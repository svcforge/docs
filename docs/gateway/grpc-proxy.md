# 静态 gRPC 转发

用 `gateway.routes` 声明静态 gRPC 路由。配置 `rpc` 后，网关在启动时根据注册的代理类型选择普通 JSON、SSE 或 WebSocket。代码中的 `gateway` 来自 `github.com/svcforge/svcforge-gateway/gateway`。

| 字段 | 说明 |
| --- | --- |
| `name` | 路由名称，可选，用于日志和排查。 |
| `method` | HTTP 方法。省略时 unary 默认 `POST`，流式代理默认 `GET`。WebSocket 使用 `GET`。 |
| `path` | HTTP 路径，支持 Fiber path 参数，例如 `/api/v1/users/:id`。 |
| `target` | 直连 gRPC 地址，例如 `127.0.0.1:9000`。 |
| `service` | 通过 registry 解析的服务名。 |
| `rpc` | 完整 gRPC 方法名，例如 `/example.v1.ExampleService/Ping`。 |
| `pool_size` | 直连 `target` 时创建的 gRPC ClientConn 数量，默认 `1`。 |
| `timeout` | 单次代理调用超时，可选，例如 `3s`。 |
| `load_balance` | `pool_size > 1` 时连接选择策略，可选，见[路由弹性治理](#路由弹性治理)。 |
| `retry` | 失败重试策略，可选，默认关闭。 |
| `circuit_breaker` | 熔断策略，可选，默认关闭。 |

每条 `rpc` 必须注册一种代理。不要同时注册 unary 和流式代理。旧配置中的 `stream` 字段已移除。下面以 unary 为例：

```go
gateway.MustRegisterProxyInvoker("/example.v1.ExampleService/Ping", gateway.NewUnaryProxy(
    func() *examplev1.PingRequest {
        return &examplev1.PingRequest{}
    },
    func(ctx context.Context, conn *grpc.ClientConn, req *examplev1.PingRequest) (*examplev1.PingResponse, error) {
        return examplev1.NewExampleServiceClient(conn).Ping(ctx, req)
    },
))
```

以上注册方式使用编译时生成的 protobuf Go 类型。

性能敏感路径推荐生成 `NewUnaryCodecProxy` 注册代码，由生成代码直接绑定 request 字段并写出 response JSON：

```go
gateway.MustRegisterProxyInvoker("/example.v1.ExampleService/Ping", gateway.NewUnaryCodecProxy(
    func() *examplev1.PingRequest { return &examplev1.PingRequest{} },
    func() *examplev1.PingResponse { return &examplev1.PingResponse{} },
    func(c *fiber.Ctx, req *examplev1.PingRequest) error {
        return nil
    },
    func(ctx context.Context, conn *grpc.ClientConn, req *examplev1.PingRequest, resp *examplev1.PingResponse) error {
        return conn.Invoke(ctx, "/example.v1.ExampleService/Ping", req, resp)
    },
    func(c *fiber.Ctx, resp *examplev1.PingResponse) error {
        return gateway.WriteSuccessJSON(c, []byte(`{"message":"pong"}`))
    },
))
```

本地多进程开发时，`registry: memory` 只在当前进程内有效。Gateway 和服务分开运行时，建议使用 `target` 直连，或者切换到 Consul 这类共享 registry 后再使用 `service`。

请求参数会按以下顺序合并到 protobuf request：

1. JSON body。
2. query 参数，不覆盖 body 中已有字段。
3. path 参数，不覆盖 body 或 query 中已有字段。

## 路由弹性治理

每条路由都可以单独开启重试、熔断和负载均衡。三者默认全部关闭，不配置时不产生任何额外开销。失败按框架错误码分类，因此 `INVALID_ARGUMENT` 这类客户端错误既不会被重试，也不会计入熔断统计。

### 重试

失败后在重新挑选的连接上重试，自动绕开坏端点：

```yaml
gateway:
  routes:
    - name: example-ping
      path: /api/v1/ping
      target: 127.0.0.1:9000
      rpc: /example.v1.ExampleService/Ping
      retry:
        max_attempts: 3      # 含首次的总尝试次数，<= 1 表示关闭
        per_try_timeout: 1s  # 单次尝试超时，省略时回退到路由 timeout
        backoff: 50ms        # 每次重试前的固定间隔，0 表示立即重试
        retry_on:            # 可安全重试的框架错误码
          - UNAVAILABLE
          - DEADLINE_EXCEEDED
```

`retry_on` 省略时默认为 `UNAVAILABLE` 和 `DEADLINE_EXCEEDED`。只对幂等 RPC 开启重试：一个瞬时的 `UNAVAILABLE` 仍有可能已经在后端生效。

### 熔断

当滚动窗口内的失败率超过阈值时跳闸，之后的请求直接以 `UNAVAILABLE` 短路返回，直到一次探测成功为止。熔断包在重试之外，因此「重试耗尽后仍失败」只计为一次熔断失败：

```yaml
gateway:
  routes:
    - name: example-ping
      path: /api/v1/ping
      target: 127.0.0.1:9000
      rpc: /example.v1.ExampleService/Ping
      circuit_breaker:
        min_requests: 20        # 窗口内达到此调用数后才可能跳闸
        failure_ratio: 0.5      # 触发跳闸的失败比例，区间 (0,1]
        window: 10s             # closed 状态下统计调用的滚动窗口
        open_timeout: 5s        # open 持续多久后放行一次 half-open 探测
        half_open_max_calls: 1  # half-open 状态允许的并发探测数
```

只有服务端/传输类失败（`UNAVAILABLE`、`DEADLINE_EXCEEDED`、`INTERNAL`）会计入跳闸，客户端错误永远不会打开熔断器。

### 负载均衡

当 `pool_size` 大于 `1` 时，`load_balance` 决定请求如何分散到连接池：

```yaml
gateway:
  routes:
    - name: example-ping
      path: /api/v1/ping
      target: 127.0.0.1:9000
      rpc: /example.v1.ExampleService/Ping
      pool_size: 4
      load_balance: least_conn  # round_robin（默认）| least_conn | random
```

`round_robin` 按顺序轮询连接；`least_conn` 选择在途请求数最少的连接，在请求延迟不均时更优；`random` 均匀随机。未知或空值回退为 `round_robin`。

## WebSocket 流式代理

将路由声明为 `GET`，并通过 `MustRegisterBidiStreamProxy` 为该 RPC 注册双向流代理。网关会将它作为 WebSocket 入口：

```yaml
gateway:
  routes:
    - name: chat
      method: GET
      path: /ws/chat
      target: 127.0.0.1:9000
      rpc: /example.v1.Chat/Stream
```

```go
gateway.MustRegisterBidiStreamProxy("/example.v1.Chat/Stream",
    func() proto.Message { return &chatv1.ServerMessage{} }, // server → client 每帧类型
    func() proto.Message { return &chatv1.ClientMessage{} }, // client → server 每帧类型
)
```

该路由以 HTTP upgrade 方式暴露为 WebSocket 端点，非 upgrade 请求返回 `426 Upgrade Required`。两个方向由各自的 goroutine 独立泵送，任一侧关闭都会解除另一侧的阻塞。

**编码协商**：编码方式由客户端的**第一帧**决定，并在整条连接生命周期内固定：

| 客户端首帧类型 | client → server | server → client |
| --- | --- | --- |
| 文本帧（text） | protojson（JSON）解码 | protojson 编码，写回文本帧 |
| 二进制帧（binary） | proto wire format 解码 | proto wire format 编码，写回二进制帧 |

同一个路由可同时接受文本和二进制客户端，每条连接独立协商，互不影响。客户端选择二进制编码时，payload 通常比 JSON 小 30–40%，适合移动端或高频消息场景。

需要注意：

- 重试和单次调用超时对流不生效；配置了熔断时也只在**建流阶段**参与，不作用于流中途的每一帧。
- 每条流在建立时从连接池选定一条连接，并在整条流生命周期内固定使用。
- 路由级插件（鉴权等）在 upgrade 前的 HTTP 握手阶段执行。
- 关闭 WebSocket 会半关闭 gRPC 流；服务端流结束（`io.EOF`）会关闭 WebSocket。

## 服务端流式（SSE）

用 `MustRegisterServerStreamProxy` 为 RPC 注册服务端流代理。路由接收一个请求（从 body/query/path 绑定），把每条 gRPC 响应作为 SSE 事件返回：

```yaml
gateway:
  routes:
    - name: feed
      method: GET
      path: /sse/feed
      target: 127.0.0.1:9000
      rpc: /example.v1.Feed/Stream
```

```go
gateway.MustRegisterServerStreamProxy("/example.v1.Feed/Stream",
    func() proto.Message { return &feedv1.FeedRequest{} }, // 单个请求
    func() proto.Message { return &feedv1.FeedEvent{} },   // 每条推送事件
)
```

响应使用 `Content-Type: text/event-stream`，每条 gRPC 消息写成一个 `data: <json>` 事件。流式路由默认使用 HTTP `GET`（这样浏览器 `EventSource` 可直接使用），除非显式设置 `method`。gRPC 流结束（`io.EOF`）会关闭响应。

约束与 WebSocket 一致：重试和单次超时不生效，配置了熔断时也只在建流阶段参与，路由级插件在流开始前执行。
