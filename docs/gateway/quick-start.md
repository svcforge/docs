# 网关快速开始

这个 Docker Compose 示例由网关、Consul、模拟 gRPC 服务和模拟 HTTP 服务组成。不需要连接业务系统，也不需要在宿主机安装 Go 或 protoc。

## 运行示例

安装 Git、Docker Compose 和 curl，然后执行：

```bash
git clone https://github.com/svcforge/svcforge-gateway.git
cd svcforge-gateway/examples/docker-compose
docker compose up -d --build
bash smoke.sh
```

网关默认仅监听宿主机的 `127.0.0.1:18080`。如端口冲突，先在同一终端设置 `export GATEWAY_PORT=18081`。第一次构建需下载公开的镜像和 Go 模块。

## 看见动态路由和 SSE

```bash
BASE="http://127.0.0.1:${GATEWAY_PORT:-18080}"
curl -fsS "$BASE/api/v1/catalog/items/42"
curl -iN "$BASE/v1/chat/completions" \
  -H 'Accept: application/json' -H 'Content-Type: application/json' \
  -d '{"stream":true}'
```

第一条请求应返回 `demo-42`，路由由 gRPC 服务发布到 Consul。第二条请求应先看到一条 SSE 事件，约 3 秒后才收到 `[DONE]`；客户端的 `Accept` 不决定代理模式。把请求体改成 `{"stream":false}` 时，模拟上游返回普通 JSON。

如果想验证**网关不重启也会发现新路由**，先停掉完整示例，再单独启动网关及其依赖：

```bash
docker compose down
docker compose up -d --build gateway
curl -i "$BASE/api/v1/catalog/items/42"  # catalog 未启动时是 404
docker compose up -d catalog
bash smoke.sh                          # 等 Consul 健康检查与网关拉取
docker compose down
```

Consul 使用开发模式，不对宿主机发布端口。这个栈仅供本地验证，不是生产部署模板。
