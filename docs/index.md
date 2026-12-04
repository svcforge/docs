---
layout: home
homeBanner: true
homeFooter: true
footer: false
title: Service Forge 开发文档
description: 用 Service Forge 开发 Go gRPC 服务，或单独部署 svcforge-gateway 接入 HTTP、SSE 和 WebSocket 流量。

---

<script setup>
import HomeArchitecture from './.vitepress/theme/HomeArchitecture.vue'
</script>

<div class="vp-doc site-home">

  <section class="site-home__section" aria-labelledby="快速上手">
    <header class="site-home__heading">
      <p class="site-home__index" aria-hidden="true">01 / GET STARTED</p>
      <h2 id="快速上手">快速上手</h2>
      <p>开发新服务，或先用现有上游试跑网关。两条路线可以分别跑通。</p>
    </header>
    <div class="site-home__tracks">
      <article class="site-home__track site-home__track--framework">
        <p class="site-home__eyebrow">service-forge</p>
        <h3>创建第一个 Go 服务</h3>
        <p>用 CLI 生成项目，再实现一个 protobuf 接口。本地先用内存组件跑通，不必先搭数据库。</p>
        <div class="site-home__command">
          <span>Go + Buf</span>
          <code>svcforge new demo</code>
        </div>
        <div class="site-home__track-links">
          <a class="site-home__primary-link" href="/guide/getting-started">跟着教程创建服务 <span aria-hidden="true">→</span></a>
          <a href="/guide/develop-business-api">编写 gRPC 接口</a>
        </div>
      </article>
      <article class="site-home__track site-home__track--gateway">
        <p class="site-home__eyebrow">svcforge-gateway</p>
        <h3>用 Compose 跑起网关</h3>
        <p>启动网关、Consul 和模拟上游，本地验证 HTTP 转发、SSE 首帧和动态 gRPC 路由。</p>
        <div class="site-home__command">
          <span>Docker Compose</span>
          <code>docker compose up -d --build</code>
        </div>
        <div class="site-home__track-links">
          <a class="site-home__primary-link" href="/gateway/quick-start">运行网关示例 <span aria-hidden="true">→</span></a>
          <a href="/gateway/">查看网关文档</a>
        </div>
      </article>
    </div>
  </section>

  <section class="site-home__section" aria-labelledby="架构设计">
    <header class="site-home__heading">
      <p class="site-home__index" aria-hidden="true">02 / ARCHITECTURE</p>
      <h2 id="架构设计" tabindex="-1">架构设计</h2>
    </header>
    <HomeArchitecture />
  </section>

  <section class="site-home__section" aria-labelledby="文档与参考">
    <header class="site-home__heading">
      <p class="site-home__index" aria-hidden="true">03 / REFERENCE</p>
      <h2 id="文档与参考">文档与参考</h2>
      <p>跑通示例后，按任务查配置、部署细节和测试结果。</p>
    </header>
    <ul class="site-home__resources">
      <li><a href="/guide/configuration"><strong>框架配置</strong><span>查 YAML 字段与配置加载方式</span></a></li>
      <li><a href="/gateway/plugins"><strong>网关插件与鉴权</strong><span>配置鉴权、限流与可观测性</span></a></li>
      <li><a href="/guide/architecture"><strong>分层与生命周期</strong><span>了解模块装配、健康检查和优雅关闭</span></a></li>
      <li><a href="/gateway/benchmarks"><strong>基准测试</strong><span>查看测试环境、吞吐量与 P99 延迟</span></a></li>
    </ul>
  </section>

</div>
