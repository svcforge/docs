# 网关性能与测试

压测代码位于独立的 [svcforge-gateway 仓库](https://github.com/svcforge/svcforge-gateway)，不要在框架仓库运行旧的 `./transport/gateway` 测试命令。

## 回归与复测

在网关仓库根目录执行：

```bash
go test ./gateway/...
go test -race ./gateway/...
bash bench/run.sh
```

`bench/run.sh` 需要 Go、wrk、curl 和 Python 3。默认按 32、128 连接各执行三轮 5 秒测量，打印 RPS、P50、P99 和错误计数。可用 `BENCH_SCENARIOS` 和 `BENCH_CONNECTIONS` 缩小范围。环境与用法见 [测试说明](https://github.com/svcforge/svcforge-gateway/blob/main/docs/testing.md)。

## macOS 回环实测

2026-12-04，网关 `2bea7bc`，Apple M5 Pro、Go 1.27.4、wrk 4.2.0。网关 `GOMAXPROCS=4`，下表为 128 连接的中位数，完整复测 60 轮未观察到非成功响应或 socket 错误。

| 场景 | RPS | P99 |
| --- | ---: | ---: |
| HTTP/JSON → gRPC，无插件 | 124,218 | 1.93 ms |
| HTTP/JSON → gRPC，5 插件 | 118,563 | 2.15 ms |
| grpc-gateway v2 参照 | 98,092 | 2.44 ms |
| 普通 HTTP GET，15 B，无插件 | 89,515 | 1.74 ms |
| 普通 HTTP GET，15 B，直连 | 156,331 | 1.02 ms |

这些数据不等于生产容量。完整矩阵、历史对照和 Linux 下与 nginx 等网关的比较见 [网关基准报告](https://github.com/svcforge/svcforge-gateway#performance-benchmarks)。
