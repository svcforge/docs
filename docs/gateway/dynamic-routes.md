# 从 Protobuf 自动发布网关路由

业务服务在 `.proto` 中声明 HTTP 映射。启动时，Service Forge 把映射、认证选项和 protobuf 描述符发布到 Consul。Gateway 根据健康实例与清单版本加载路由。接入新服务，或新增、修改已发布 RPC 的 HTTP 映射时，只需发布业务服务。

> 示例适用于公开的 Service Forge `v0.1.0-preview.4` 和独立网关 `svcforge-gateway`。可直接运行 [Docker Compose 示例](/gateway/quick-start)，不依赖相邻源码仓库。

## 1. 连接同一套 Consul

Gateway 和业务服务都需加载 Consul 注册中心。在已有的 `runtime.components` 列表里修改 `registry` 项，并在 `modules` 中配置可达地址。保留各进程需要的其他组件。

```yaml
runtime:
  components:
    - name: registry
      provider: consul

modules:
  consul:
    address: 127.0.0.1:8500
```

如果服务绑定 `0.0.0.0` 且与 Gateway 分属不同容器或机器，用 `grpc.register_ip` 设置 Consul 和 Gateway 都能访问的地址。Compose 可以使用对应服务的 DNS 名称，例如 `identity-service`。若要默认保护这些路由，在 Gateway 的 `gateway.plugins` 中显式启用认证插件。以下示例使用全局 JWT，密钥来自网关进程的环境变量：

```yaml
gateway:
  plugins:
    - name: jwt
      config:
        secret: "${JWT_SECRET}"
```

也可启用全局 `api_key`。没有启用认证插件时，Gateway 默认允许匿名访问自动发布的路由。`enabled: false` 表示不启用该插件。

使用 Protobuf 自动发布模式时，省略 Gateway 的 `dynamic_routes`，并省略业务服务的 `grpc.publish_routes` 和 `grpc.route_policy`。如果旧 Gateway 中已有相同方法和路径的静态路由，迁移时移除它，因为静态路由优先匹配。

## 2. 在 .proto 中声明接口

```protobuf
syntax = "proto3";

package example.v1;

import "google/api/annotations.proto";
import "svcforge/gateway/v1/policy.proto";

option go_package = "demo/api/gen/go/example/v1;examplev1";

service ExampleService {
  option (svcforge.gateway.v1.forward_account_id) = true;

  rpc GetItem(GetItemRequest) returns (Item) {
    option (google.api.http) = { get: "/api/v1/items/{id}" };
  }

  rpc GetStatus(GetStatusRequest) returns (GetStatusResponse) {
    option (google.api.http) = { get: "/api/v1/status" };
    option (svcforge.gateway.v1.allow_anonymous) = true;
  }
}

message GetItemRequest { string id = 1; }
message Item { string id = 1; }
message GetStatusRequest {}
message GetStatusResponse { string status = 1; }
```

| 声明 | 行为 |
| --- | --- |
| `google.api.http` | 把 RPC 映射到公开的 HTTP 方法和路径。没有此注解的 RPC 只保留 gRPC 调用。 |
| 默认认证 | 继承网关启用的全局认证。启用 JWT 后，请求需要 `Authorization: Bearer <token>`。 |
| `allow_anonymous` | 对单个动态 RPC 跳过全局认证插件。访问日志、限流等其他插件仍执行，业务服务也可验证 WebSocket 首帧。 |
| `forward_account_id` | 全局 JWT 启用时，要求该 protobuf 服务的受保护 RPC 携带 `account_id` 声明，并把已验证的值转发为 gRPC metadata `x-account-id`。 |

Unary 路由支持字面路径和标量 `{field}` 参数。省略 `body` 时绑定查询参数，`body: "*"` 时绑定 JSON 请求体。路径参数绑定到对应字段。为双向流声明不带请求体的固定 GET 路径，可以通过 WebSocket 代理，支持 JSON 文本帧和 protobuf 二进制帧。服务端流式 SSE 仍可通过静态路由接入。

## 3. 本地生成并部署服务

1. 给 Buf v2 配置的 `deps` 加上 `buf.build/googleapis/googleapis`，然后运行 `buf dep update` 更新依赖锁定。
2. 新项目通过 `svcforge new` 获得共享的 `policy.proto`。使用标准 `api/proto` 目录的已有项目运行 `svcforge proto gen` 时会自动补齐该文件。
3. 安装 `protoc-gen-go` 和 `protoc-gen-go-grpc`，配置 Buf 使用本地插件，然后运行 `svcforge proto gen`。Buf 会解析共享 schema 中的选项，生成代码时复用框架自带的 Go 扩展类型。
4. 实现并注册对应 gRPC handler，重新构建并重启业务服务。

```yaml
# buf.gen.yaml
version: v2
plugins:
  - local: protoc-gen-go
    out: api/gen/go
    opt: paths=source_relative
  - local: protoc-gen-go-grpc
    out: api/gen/go
    opt: paths=source_relative
inputs:
  - directory: .
    exclude_paths:
      - api/proto/svcforge/gateway/v1/policy.proto
```

新项目的 Buf 模板包含共享 schema 的生成排除项，可以直接运行 `buf generate`。已有项目使用旧模板时，`svcforge proto gen` 会在本次生成中自动排除共享 schema。若已有 schema 与 CLI 内置版本不同，CLI 会报告冲突并保留原文件。

以 [Docker Compose 示例](https://github.com/svcforge/svcforge-gateway/tree/main/examples/docker-compose) 的 `catalog` 服务为例，更新 protobuf 和生成的代码后，在示例目录重新构建服务：

```bash
docker compose up -d --build --no-deps catalog
```

等该版本实例通过 Consul 健康检查后，从原有 Gateway 地址访问新接口。Gateway 默认每 2 秒刷新路由；首次可用时间还受 Consul 健康检查影响。

## 4. 验证和排查

- 先请求 Gateway 的 `/health`，再请求实际业务接口。`/health` 只代表 Gateway 进程可访问。
- 启用全局 JWT 后，受保护的接口应拒绝无有效 token 的请求。带上 token 后验证业务响应；启用 `forward_account_id` 时也验证后端收到了正确身份。
- 若业务接口返回 `404`，检查 RPC 是否已注解并注册、服务是否重新构建、Consul 是否有对应清单、实例是否已经健康，以及路径和 HTTP 方法是否一致。
- 若新版本一直未生效，查看 Gateway 的 `dynamic route refresh failed` 日志。无效清单和跨服务路径冲突会保留上一份有效路由快照。
- 共用 Consul 时使用 ACL 限制写入权限。服务只能写自己的注册信息和 `svcforge/routes/v1/<服务名>` 清单，Gateway 需要读取清单和健康实例。可信的服务发布者可以声明对外路由和匿名例外。

也可以继续使用 [静态路由](/gateway/grpc-proxy)。需要按路由使用重试、熔断或 SSE 时可采用该方式。
