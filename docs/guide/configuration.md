# 配置系统

Service Forge 使用 YAML 配置，并在启动时把多个文件合并成一个配置对象。

## 加载顺序

`config.Load` 默认从 `config/` 目录加载文件：

```text
base.yaml
envs/<environment>.yaml
services/<serviceName>.yaml
local.yaml
```

加载顺序越靠后，优先级越高。不存在的文件会被跳过。

## 环境选择

如果调用时没有传入 `Environment`，框架会读取 `APP_ENV`。如果 `APP_ENV` 也为空，则使用：

```text
development
```

## 常用配置

生成项目的基础配置示例：

```yaml
app:
  name: demo
  version: v0.1.0
  env: development
  debug: true

gateway:
  listen_ip: 0.0.0.0
  port: 8080
  disable_startup_message: true
  plugins:
    - name: recovery
    - name: access_log
      config:
        skip_paths: ["/health"]
    - name: metrics
  routes:
    - name: example-ping
      method: POST
      path: /api/v1/ping
      target: 127.0.0.1:9000
      rpc: /example.v1.ExampleService/Ping
      pool_size: 1
      timeout: 3s

log:
  format: text
  level: info
  module_lifecycle: false

grpc:
  listen_ip: 0.0.0.0
  port: 9000
```

## Gateway 自动发现

业务服务和网关可以使用同一套 Consul。配置见 [动态路由](/gateway/dynamic-routes)。

## Gateway 静态路由配置

根据上游协议，参见 [HTTP 反向代理](/gateway/http-proxy) 或 [静态 gRPC 转发](/gateway/grpc-proxy)。重试、熔断和负载均衡也在静态 gRPC 转发一节说明。

## Gateway 插件配置

插件默认关闭，按配置顺序执行。参见 [插件与鉴权](/gateway/plugins)。

## 服务名覆盖

启动服务时可以传入 `ServiceName`：

```go
bundle, err := config.Load[struct{}](config.LoadOptions{
    ConfigDir:   "config",
    ServiceName: "example-service",
    EnableLocal: true,
})
```

当 `ServiceName` 不为空时，核心配置里的 `app.name` 会被设置为当前服务名。

## 应用自定义配置

`config.Load[T]` 支持把同一份合并后的 YAML 同时解码到应用自己的配置结构：

```go
type AppConfig struct {
    Payment struct {
        Timeout string `yaml:"timeout"`
    } `yaml:"payment"`
}

bundle, err := config.Load[AppConfig](config.LoadOptions{
    ConfigDir: "config",
})
if err != nil {
    log.Fatal(err)
}

fmt.Println(bundle.App.Payment.Timeout)
```

## 模块配置

适配器可以通过 `config.ModuleConfig[T]` 读取 `modules.<name>` 下的配置：

```go
cfg, err := config.ModuleConfig[RedisConfig](bundle.Core, "redis")
```

这种方式让核心配置保持稳定，同时允许不同 adapter 拥有自己的配置结构。

## 日志

默认日志较安静，模块生命周期日志和 Fiber 启动 banner 都是关闭的。

调试模块启动过程：

```yaml
log:
  format: text
  level: debug
  module_lifecycle: true
```

生产环境可以使用 JSON：

```yaml
log:
  format: json
  level: info
```
