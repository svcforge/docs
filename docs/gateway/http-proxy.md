# HTTP 反向代理与 SSE

上游是普通 HTTP 服务时，在 `target` 中填写 `http://` 或 `https://` URL，不填写 `rpc`。

```yaml
gateway:
  routes:
    - name: chat
      method: POST
      path: /v1/chat/completions
      target: http://chat-backend:8081
      timeout: 10s
```

`method` 省略时默认 `GET`，配置为 `"*"` 可匹配全部方法。网关把请求路径和查询参数转给上游；如果 `target` 带路径，这段路径会加在原路径前面，而不是做路径截断。HTTPS 上游按系统信任库校验证书。

## 同一路由返回 JSON 或 SSE

网关收到上游的 `Content-Type: text/event-stream` 后，向 HTTP/1.1 客户端逐步转发响应头和数据，不等待流结束。若上游返回 JSON（包括错误响应），按普通 HTTP 响应转发。

- **不看客户端的 `Accept`，也不解析请求体来判断是否为 SSE。**
- **不配置 `stream`。** 请求体里的 `stream` 可供上游应用选择输出方式，但不是网关配置。
- 如果第一帧迟迟不到，先确认上游是否及时发出响应头与数据，再确认网关前面的代理没有缓冲。已开始的 SSE 由流式读写进展超时保护，不使用等待首个上游响应的超时来限制整个流。

可用 [Compose 快速开始](/gateway/quick-start) 观察首帧先于结束到达。

## 大请求与大响应

已知大于 256 KiB 的响应会走流式转发；未知长度且读超过该阈值的响应也会切换到流式。大于 256 KiB 或使用 chunked 编码的请求，可以走单独的上传连接池；默认入口请求体上限为 4 MiB。流式上传不自动重发。详情见 [HTTP 上游文档](https://github.com/svcforge/svcforge-gateway#http-upstream-routes)。

普通 HTTP 上游目前不支持 WebSocket upgrade、注册中心发现、按路由重试或熔断。若上游是 gRPC 双向流，使用 [静态 gRPC 转发](/gateway/grpc-proxy#websocket-流式代理)，也可按 [动态路由](/gateway/dynamic-routes) 声明固定 GET 路径。
