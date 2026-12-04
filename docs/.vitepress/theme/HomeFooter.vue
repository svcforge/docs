<script setup>
import { withBase } from 'vitepress'

const groups = [
  {
    name: '开发文档',
    links: [
      { label: 'Go 服务快速开始', href: '/guide/getting-started' },
      { label: '开发 gRPC 接口', href: '/guide/develop-business-api' },
      { label: '框架架构', href: '/guide/architecture' }
    ]
  },
  {
    name: '网关指南',
    links: [
      { label: 'Docker Compose 示例', href: '/gateway/quick-start' },
      { label: 'Consul 动态路由', href: '/gateway/dynamic-routes' },
      { label: '基准测试', href: '/gateway/benchmarks' }
    ]
  },
  {
    name: '开源项目',
    links: [
      { label: 'service-forge', href: 'https://github.com/svcforge/service-forge' },
      { label: 'svcforge-gateway', href: 'https://github.com/svcforge/svcforge-gateway' },
      { label: '文档源码', href: 'https://github.com/svcforge/docs' }
    ]
  }
]
</script>

<template>
  <footer class="forge-footer">
    <div class="forge-footer__inner">
      <div class="forge-footer__main">
        <div class="forge-footer__brand">
          <a class="forge-footer__name" :href="withBase('/')">
            <img :src="withBase('/logo.png')" alt="" width="24" height="24">
            Service Forge
          </a>
          <p>开源 Go gRPC 服务框架与独立 API 网关。</p>
        </div>
        <nav class="forge-footer__groups" aria-label="页脚导航">
          <div v-for="(group, index) in groups" :key="group.name" class="forge-footer__group">
            <p :id="'forge-footer-group-' + index">{{ group.name }}</p>
            <ul :aria-labelledby="'forge-footer-group-' + index">
              <li v-for="link in group.links" :key="link.href">
                <a :href="link.href.startsWith('/') ? withBase(link.href) : link.href">{{ link.label }}</a>
              </li>
            </ul>
          </div>
        </nav>
      </div>
      <div class="forge-footer__meta">
        <div class="forge-footer__license">
          <span>Apache-2.0</span>
          <a href="https://github.com/svcforge/service-forge/blob/main/LICENSE">框架许可证</a>
          <a href="https://github.com/svcforge/svcforge-gateway/blob/main/LICENSE">网关许可证</a>
        </div>
        <a class="forge-footer__top" href="#VPContent">返回顶部 <span aria-hidden="true">↑</span></a>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.forge-footer {
  border-top: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.forge-footer__inner {
  max-width: 1280px;
  margin-inline: auto;
  padding: clamp(28px, 4vw, 48px) 96px 20px;
}

.forge-footer__main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  gap: clamp(20px, 4vw, 52px);
}

.forge-footer__name {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--vp-c-text-1);
  font-size: 16px;
  font-weight: 700;
}

.forge-footer__name img {
  filter: url('/logo-treatment.svg#remove-matte');
}

.forge-footer__brand p {
  margin-top: 8px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.6;
}

.forge-footer__groups {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.forge-footer__group p {
  color: var(--vp-c-text-1);
  font-size: 14px;
  font-weight: 700;
}

.forge-footer__group ul {
  display: grid;
  gap: 8px;
  margin: 9px 0 0;
  padding: 0;
  list-style: none;
}

.forge-footer__group a,
.forge-footer__meta {
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.forge-footer__meta {
  display: flex;
  gap: 12px 20px;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 28px;
  padding-top: 14px;
  border-top: 1px solid var(--vp-c-divider);
}

.forge-footer__license {
  display: flex;
  gap: 6px 14px;
  flex-wrap: wrap;
}

.forge-footer__license span {
  color: var(--vp-c-text-1);
  font: 600 12px/1.7 var(--vp-font-family-mono);
}

.forge-footer__top {
  font-weight: 650;
  white-space: nowrap;
}

.forge-footer a:hover {
  color: var(--vp-c-text-1);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.forge-footer a:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

@media (width < 960px) {
  .forge-footer__inner { padding-inline: 80px; }
  .forge-footer__main { grid-template-columns: minmax(0, 1fr); }
}

@media (width <= 640px) {
  .forge-footer__inner { padding-inline: 48px; }
  .forge-footer__groups { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (width = 640px) {
  .forge-footer__inner { padding-inline: 72px; }
}

@media (width < 375px) {
  .forge-footer__groups { grid-template-columns: minmax(0, 1fr); }
}
</style>
