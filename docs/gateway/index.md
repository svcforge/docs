# svcforge-gateway

`svcforge-gateway` 是独立的 Go 网关。可以嵌入 Service Forge 应用，也可以作为单独进程部署。框架和网关分别发布；仅开发 gRPC 服务时，不需要依赖网关实现。

## 按上游选择

| 需求 | 配置方式 | 文档 |
| --- | --- | --- |
| 转发现有 HTTP/HTTPS 服务 | `gateway.routes` 指定 HTTP URL，不填 `rpc`。按上游响应头识别 SSE。 | [HTTP 反向代理](/gateway/http-proxy) |
| 把指定 gRPC 口暴露给客户端 | 配置 `rpc`，并注册 unary、服务端流或双向流代理。 | [静态 gRPC 转发](/gateway/grpc-proxy) |
| 服务自己发布 API | 在 protobuf 声明 HTTP 映射，通过 Consul 发布。网关根据健康实例刷新路由。 | [Consul 动态路由](/gateway/dynamic-routes) |

纯静态部署无需 Consul。静态和动态路由可以同时存在，匹配时静态路由优先。插件按需启用，见 [插件与鉴权](/gateway/plugins)。

先跑 [Docker Compose 快速开始](/gateway/quick-start)，再查看 [性能与测试](/gateway/benchmarks)。源码与问题反馈见 [svcforge-gateway 仓库](https://github.com/svcforge/svcforge-gateway)。
