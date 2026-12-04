<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'

const architecture = ref(null)
let observer

onMounted(() => {
  if (!('IntersectionObserver' in window)) return

  const visibleRatio = 0.3
  observer = new IntersectionObserver((entries) => {
    for (const { target, intersectionRatio } of entries) {
      target.classList.toggle('architecture__lane--visible', intersectionRatio >= visibleRatio)
    }
  }, { threshold: visibleRatio })

  architecture.value?.querySelectorAll('.architecture__lane').forEach(lane => observer.observe(lane))
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="architecture" class="architecture">
    <p class="architecture__intro">网关负责接入流量，框架负责运行业务服务。两者可以独立使用；组合部署时，可用 Consul 让服务自行发布 gRPC 路由。</p>

    <nav class="architecture__overview" aria-label="首页架构导航">
      <a class="architecture__entry architecture__lane--traffic" href="#home-architecture-traffic">
        <strong>请求转发</strong><span>HTTP 代理、gRPC 转码</span>
      </a>
      <a class="architecture__entry architecture__lane--routes" href="#home-architecture-routes">
        <strong>动态路由</strong><span>Consul 发布、后台刷新</span>
      </a>
      <a class="architecture__entry architecture__lane--runtime" href="#home-architecture-runtime">
        <strong>服务运行时</strong><span>模块生命周期、业务分层</span>
      </a>
    </nav>

    <section class="architecture__lane architecture__lane--traffic" aria-labelledby="home-architecture-traffic">
      <div class="architecture__header">
        <span class="architecture__number" aria-hidden="true">01</span>
        <div>
          <h3 id="home-architecture-traffic" tabindex="-1">请求怎么转发</h3>
          <p>网关先匹配路由，静态路由优先；鉴权、限流等插件按配置启用。</p>
        </div>
      </div>
      <ol class="architecture__flow" aria-label="从客户端到上游的请求顺序">
        <li><strong>客户端</strong><span>HTTP 请求或 WebSocket 连接</span></li>
        <li><strong>svcforge-gateway</strong><span>路由匹配、插件、代理分发</span></li>
        <li><strong>上游服务</strong><span>已有 HTTP 服务，或实现了 protobuf 契约的 gRPC 服务</span></li>
      </ol>
      <div class="architecture__branches">
        <div class="architecture__branch">
          <h4><a href="/gateway/http-proxy">HTTP 反向代理</a></h4>
          <p>普通 HTTP 路由根据上游的 <code>Content-Type</code> 区分普通响应和 SSE。上游返回 <code>text/event-stream</code> 时直接流式转发，不依赖客户端的 <code>Accept</code>，也不用配置 <code>stream</code>。</p>
        </div>
        <div class="architecture__branch">
          <h4><a href="/gateway/grpc-proxy">gRPC 转码与代理</a></h4>
          <p>一元 RPC 对应 HTTP/JSON，服务端流可通过静态路由输出 SSE，双向流通过 WebSocket 转发。静态路由用注册的代理实现，动态路由根据 protobuf 描述符转码。</p>
        </div>
      </div>
    </section>

    <section class="architecture__lane architecture__lane--routes" aria-labelledby="home-architecture-routes">
      <div class="architecture__header">
        <span class="architecture__number" aria-hidden="true">02</span>
        <div>
          <h3 id="home-architecture-routes" tabindex="-1">动态路由怎么更新</h3>
          <p>服务发布映射，网关后台更新路由。这个流程不在每次请求的转发路径上。</p>
        </div>
      </div>
      <ol class="architecture__flow" aria-label="Consul 动态路由的发布与加载顺序">
        <li><strong>业务服务发布路由</strong><span>从 protobuf 生成路由清单，注册带清单版本的实例</span></li>
        <li><strong>Consul</strong><span>KV 存放清单，服务目录提供实例版本与健康状态</span></li>
        <li><strong>网关刷新路由快照</strong><span>校验清单及健康实例后原子切换；无效更新不覆盖上一份有效快照</span></li>
      </ol>
      <p class="architecture__note">动态路由支持一元 RPC 和双向流 WebSocket。只用直连静态路由时无需 Consul。 <a href="/gateway/dynamic-routes">查看发布步骤</a></p>
    </section>

    <section class="architecture__lane architecture__lane--runtime" aria-labelledby="home-architecture-runtime">
      <div class="architecture__header">
        <span class="architecture__number" aria-hidden="true">03</span>
        <div>
          <h3 id="home-architecture-runtime" tabindex="-1">Go 服务怎么装配</h3>
          <p>进程入口按 YAML 配置装配模块，由 <code>core/app</code> 管理初始化、启动、健康检查和关闭。</p>
        </div>
      </div>
      <ol class="architecture__flow" aria-label="从 gRPC Handler 到基础设施的调用顺序">
        <li><strong>gRPC Handler</strong><span>接收 protobuf 请求，调用业务逻辑</span></li>
        <li><strong>业务逻辑与 Ports</strong><span>业务依赖 <code>ports/*</code> 接口，不直接绑定第三方 SDK</span></li>
        <li><strong>基础设施 Adapters</strong><span>按配置接入 PostgreSQL、Redis、RabbitMQ、Consul 或 OpenTelemetry</span></li>
      </ol>
      <p class="architecture__note">服务可以直接暴露 gRPC，不必部署网关；本地可按组件选用内存或空实现。 <a href="/guide/runtime-components">查看可用组件</a></p>
    </section>
  </div>
</template>

<style scoped>
.architecture {
  display: grid;
  gap: 16px;
}

.architecture .architecture__intro {
  margin: 0;
  color: var(--vp-c-text-2);
}

.architecture__overview {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.architecture__overview .architecture__entry {
  display: grid;
  gap: 2px;
  padding: 10px 14px;
  border: 1px solid var(--vp-c-divider);
  border-inline-start: 3px solid var(--lane-accent);
  border-radius: 9px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.architecture__overview .architecture__entry:is(:hover, :focus-visible) {
  background: var(--lane-tint);
}

.architecture__entry strong {
  color: var(--lane-accent);
}

.architecture__entry span {
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.architecture__lane--traffic {
  --lane-accent: #3655bb;
  --lane-tint: #edf1ff;
}

.architecture__lane {
  min-width: 0;
  padding: clamp(16px, 2.6vw, 26px);
  border: 1px solid var(--vp-c-divider);
  border-radius: 15px;
  background: var(--vp-c-bg-soft);
}

.architecture__lane--routes {
  --lane-accent: #17624f;
  --lane-tint: #e4f5ef;
}

.architecture__lane--runtime {
  --lane-accent: #6840a7;
  --lane-tint: #f3ecfd;
}

.dark .architecture__lane--traffic {
  --lane-accent: #b2c0ff;
  --lane-tint: #2a3153;
}

.dark .architecture__lane--routes {
  --lane-accent: #87dbc0;
  --lane-tint: #213a33;
}

.dark .architecture__lane--runtime {
  --lane-accent: #d5b6ff;
  --lane-tint: #3b2e4e;
}

.architecture__header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
}

.architecture__number {
  flex: none;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: var(--lane-tint);
  color: var(--lane-accent);
  font: 700 13px/1 var(--vp-font-family-mono);
}

.architecture .architecture__header h3 {
  margin: 0;
  font-size: 19px;
  line-height: 1.4;
}

.architecture .architecture__header p,
.architecture .architecture__note,
.architecture .architecture__branch p {
  margin: 4px 0 0;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.65;
}

.architecture .architecture__flow {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 44px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.architecture .architecture__flow li {
  position: relative;
  display: grid;
  align-content: start;
  gap: 4px;
  margin: 0;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  overflow-wrap: anywhere;
}

.architecture__flow li:not(:last-child)::after {
  content: '';
  position: absolute;
  top: calc(50% - 5px);
  right: -27px;
  width: 8px;
  height: 8px;
  border-top: 2px solid var(--lane-accent);
  border-right: 2px solid var(--lane-accent);
  transform: rotate(45deg);
}

.architecture__flow strong {
  font-size: 15px;
  line-height: 1.45;
}

.architecture__flow span {
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.55;
}

.architecture__branches {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 14px;
}

.architecture__branch {
  min-width: 0;
  padding: 10px 13px;
  border-radius: 8px;
  background: var(--lane-tint);
  overflow-wrap: anywhere;
}

.architecture .architecture__branch h4 {
  margin: 0;
  font-size: 15px;
  line-height: 1.45;
}

.architecture .architecture__note {
  margin-top: 12px;
}

/* Two short pulses per entry into view; connectors stay visible without motion. */
@media (prefers-reduced-motion: no-preference) {
  .architecture__lane--visible .architecture__flow li:not(:last-child)::before {
    --particle-x: 34px;
    --particle-y: 0px;
    content: '';
    position: absolute;
    top: calc(50% - 2px);
    left: calc(100% + 4px);
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--lane-accent);
    box-shadow: 0 0 6px var(--lane-accent);
    opacity: 0;
    pointer-events: none;
    animation: architecture-pulse 2s linear 2;
  }

  .architecture__lane--visible .architecture__flow li:nth-child(2)::before {
    animation-delay: 420ms;
  }
}

@keyframes architecture-pulse {
  0%, 12% { opacity: 0; transform: translate(0, 0); }
  20%, 48% { opacity: 0.92; }
  60%, 100% { opacity: 0; transform: translate(var(--particle-x), var(--particle-y)); }
}

@media (max-width: 640px) {
  .architecture .architecture__flow,
  .architecture__branches,
  .architecture__overview {
    grid-template-columns: minmax(0, 1fr);
  }

  .architecture .architecture__flow {
    gap: 26px;
  }

  .architecture__flow li:not(:last-child)::after {
    top: auto;
    right: calc(50% - 4px);
    bottom: -17px;
    width: 6px;
    height: 6px;
    transform: rotate(135deg);
  }

  @media (prefers-reduced-motion: no-preference) {
    .architecture__lane--visible .architecture__flow li:not(:last-child)::before {
      --particle-x: 0px;
      --particle-y: 16px;
      top: calc(100% + 3px);
      left: calc(50% - 2px);
    }
  }
}
</style>
