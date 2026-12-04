<script setup>
import { withBase } from 'vitepress'
</script>

<template>
  <section class="forge-banner" aria-labelledby="forge-banner-title">
    <div class="forge-banner__frame">
      <div class="forge-banner__copy">
        <p class="forge-banner__brand">
          <img :src="withBase('/logo.png')" alt="" width="24" height="24">
          <span>Service Forge</span>
          <span class="forge-banner__brand-label">开发文档</span>
        </p>
        <h1 id="forge-banner-title">开发 Go 服务<span>接入 API 流量</span></h1>
        <p class="forge-banner__lede">用 Service Forge 开发 gRPC 服务，或用 svcforge-gateway 代理已有的 HTTP 和 gRPC 上游。两个项目可以独立使用，也能一起部署。</p>
        <div class="forge-banner__actions">
          <a class="forge-banner__action forge-banner__action--primary" :href="withBase('/guide/getting-started')">开发 Go 服务<span aria-hidden="true">↗</span></a>
          <a class="forge-banner__action" :href="withBase('/gateway/quick-start')">部署 API 网关<span aria-hidden="true">↗</span></a>
        </div>
        <a class="forge-banner__architecture" href="#架构设计">查看架构 <span aria-hidden="true">↓</span></a>
      </div>

      <figure class="forge-banner__diagram">
        <figcaption class="forge-banner__caption">
          <span>组合部署示例</span>
          <span class="forge-banner__caption-tag">请求路径</span>
        </figcaption>
        <ol class="forge-banner__path">
          <li>
            <span class="forge-banner__node" aria-hidden="true">01</span>
            <div class="forge-banner__step">
              <strong>客户端</strong>
              <span>HTTP / JSON · SSE · WebSocket</span>
            </div>
          </li>
          <li>
            <span class="forge-banner__node" aria-hidden="true">02</span>
            <div class="forge-banner__step forge-banner__step--gateway">
              <strong>svcforge-gateway</strong>
              <span>路由匹配、插件处理、协议转换</span>
            </div>
          </li>
          <li>
            <span class="forge-banner__node" aria-hidden="true">03</span>
            <div class="forge-banner__step">
              <strong>Go gRPC 服务</strong>
              <span>用 Service Forge 装配运行时组件</span>
            </div>
          </li>
        </ol>
      </figure>
    </div>
  </section>
</template>

<style scoped>
.forge-banner {
  --hero-title: #17233a;
  --hero-copy: #4a596f;
  --hero-accent: #244fba;
  --hero-line: #d8e1f0;
  --hero-surface: #f4f7fd;
  --hero-glow: #e6eafa;
  --hero-dot: #a9bad8;
  --diagram-surface: #f9fbff;
  --diagram-link: #91a5c9;
  --diagram-node: #edf2fb;
  --diagram-highlight: #e9effe;
  --diagram-highlight-line: #bacbf3;
  --diagram-shadow: #233a6c12;
  --hero-button: #244fba;
  --hero-button-text: #fff;
  position: relative;
  isolation: isolate;
  background:
    linear-gradient(180deg, var(--vp-c-bg) 0%, transparent 25%, transparent 53%, var(--vp-c-bg) 100%),
    radial-gradient(ellipse at 78% 25%, var(--hero-glow), transparent 66%),
    var(--hero-surface);
}

.dark .forge-banner {
  --hero-title: #f0f4ff;
  --hero-copy: #b4c0d4;
  --hero-accent: #a1bbff;
  --hero-line: #323d56;
  --hero-surface: #191f30;
  --hero-glow: #242741;
  --hero-dot: #56668d;
  --diagram-surface: #202737;
  --diagram-link: #778bb3;
  --diagram-node: #293650;
  --diagram-highlight: #293857;
  --diagram-highlight-line: #4c6294;
  --diagram-shadow: #0003;
  --hero-button: #a1bbff;
  --hero-button-text: #14254a;
}

.forge-banner__frame {
  display: grid;
  grid-template-columns: minmax(0, 1.14fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(24px, 4.5vw, 60px);
  max-width: 1280px;
  margin-inline: auto;
  /* Match the VitePress home content gutter plus the site-home gutter. */
  padding: clamp(36px, 5vw, 72px) 96px;
}

.forge-banner::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 0;
  background: radial-gradient(circle, var(--hero-dot) 0.75px, transparent 1.4px) 0 0 / 16px 16px;
  mask-image: radial-gradient(ellipse 54% 59% at 82% 29%, #0008, transparent 76%);
  pointer-events: none;
}

.forge-banner__copy,
.forge-banner__diagram {
  min-width: 0;
}

.forge-banner__brand {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 17px;
  font-size: 14px;
  font-weight: 700;
  color: var(--hero-title);
}

.forge-banner__brand img {
  flex: none;
  width: 24px;
  height: 24px;
  filter: url('/logo-treatment.svg#remove-matte');
}

.forge-banner__brand-label {
  padding-inline-start: 8px;
  border-inline-start: 1px solid var(--hero-line);
  color: var(--hero-copy);
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.forge-banner h1 {
  color: var(--hero-title);
  font-size: clamp(34px, 5.2vw, 60px);
  font-weight: 750;
  line-height: 1.15;
  letter-spacing: -0.045em;
}

.forge-banner h1 span {
  display: block;
  color: var(--hero-accent);
}

.forge-banner__lede {
  max-width: 34em;
  margin-top: 16px;
  color: var(--hero-copy);
  font-size: 15px;
  line-height: 1.75;
}

.forge-banner__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 22px;
}

.forge-banner__action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 42px;
  padding: 7px 12px;
  border: 1px solid var(--hero-line);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--hero-title);
  font-size: 14px;
  font-weight: 700;
}

.forge-banner__action--primary {
  border-color: var(--hero-button);
  background: var(--hero-button);
  color: var(--hero-button-text);
}

.forge-banner__action:hover {
  border-color: var(--hero-accent);
}

.forge-banner__action--primary:hover {
  filter: brightness(0.94);
}

.forge-banner__architecture {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  min-height: 36px;
  margin-top: 6px;
  color: var(--hero-accent);
  font-size: 14px;
  font-weight: 650;
}

.forge-banner__architecture:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.forge-banner a:focus-visible {
  outline: 2px solid var(--hero-accent);
  outline-offset: 3px;
}

.forge-banner__diagram {
  margin: 0;
  padding: clamp(14px, 2.5vw, 24px);
  border: 1px solid var(--hero-line);
  border-radius: 16px;
  background: var(--diagram-surface);
  box-shadow: 0 8px 24px var(--diagram-shadow);
  color: var(--hero-title);
}

.forge-banner__caption {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 10px;
  padding-bottom: 13px;
  border-bottom: 1px solid var(--hero-line);
  font-size: 13px;
  font-weight: 650;
}

.forge-banner__caption-tag {
  color: var(--hero-copy);
  font-size: 12px;
  font-weight: 500;
}

.forge-banner__path {
  position: relative;
  display: grid;
  gap: 7px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

.forge-banner__path::before {
  content: '';
  position: absolute;
  inset-block: 24px;
  inset-inline-start: 13px;
  border-inline-start: 1px dashed var(--diagram-link);
}

.forge-banner__path li {
  position: relative;
  display: grid;
  grid-template-columns: 27px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
}

.forge-banner__node {
  display: grid;
  place-items: center;
  width: 27px;
  height: 27px;
  border: 1px solid var(--hero-line);
  border-radius: 50%;
  background: var(--diagram-node);
  color: var(--hero-accent);
  font: 650 11px/1 var(--vp-font-family-mono);
}

.forge-banner__step {
  display: grid;
  gap: 2px;
  padding: 7px 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  overflow-wrap: anywhere;
}

.forge-banner__step--gateway {
  border-color: var(--diagram-highlight-line);
  background: var(--diagram-highlight);
}

.forge-banner__step strong {
  font-size: 14px;
  line-height: 1.45;
}

.forge-banner__step span {
  color: var(--hero-copy);
  font-size: 12px;
  line-height: 1.45;
}

@media (width < 960px) {
  .forge-banner__frame { padding-inline: 80px; }
}

@media (width < 768px) {
  .forge-banner__frame {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
  }
}

@media (width <= 640px) {
  .forge-banner__frame { padding-inline: 48px; }
}

@media (width = 640px) {
  .forge-banner__frame { padding-inline: 72px; }
}
</style>
