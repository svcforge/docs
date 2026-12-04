import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Service Forge',
  description: 'Service Forge 微服务框架与独立网关文档',
  lang: 'zh-CN',
  base: '/',
  head: [
    ['link', { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    ['link', { rel: 'icon', type: 'image/png', href: '/logo.png' }]
  ],
  cleanUrls: true,
  lastUpdated: true,
  themeConfig: {
    logo: '/logo.png',
    siteTitle: 'Service Forge',
    nav: [
      { text: '指南', link: '/guide/getting-started' },
      { text: '架构', link: '/guide/architecture' },
      { text: '网关', link: '/gateway/', activeMatch: '^/gateway/' },
      { text: '参考', link: '/reference/project-structure' }
    ],
    sidebar: {
      '/gateway/': [
        {
          text: '网关',
          items: [
            { text: '网关概览', link: '/gateway/' },
            { text: 'Docker Compose 快速开始', link: '/gateway/quick-start' }
          ]
        },
        {
          text: '路由与治理',
          items: [
            { text: 'HTTP 反向代理与 SSE', link: '/gateway/http-proxy' },
            { text: '静态 gRPC 转发', link: '/gateway/grpc-proxy' },
            { text: 'Consul 动态路由', link: '/gateway/dynamic-routes' },
            { text: '插件与鉴权', link: '/gateway/plugins' },
            { text: '性能与测试', link: '/gateway/benchmarks' }
          ]
        }
      ],
      '/': [
        {
          text: '开始使用',
          items: [
            { text: '项目介绍', link: '/' },
            { text: '快速开始', link: '/guide/getting-started' },
            { text: '架构说明', link: '/guide/architecture' }
          ]
        },
        {
          text: '使用指南',
          items: [
            { text: 'CLI 命令', link: '/guide/cli' },
            { text: '开发业务接口', link: '/guide/develop-business-api' },
            { text: '运行时组件', link: '/guide/runtime-components' },
            { text: '配置系统', link: '/guide/configuration' },
            { text: '扩展组件', link: '/guide/extension' }
          ]
        },
        {
          text: '参考',
          items: [
            { text: '项目结构', link: '/reference/project-structure' },
            { text: '排查问题', link: '/reference/troubleshooting' }
          ]
        }
      ]
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档'
          },
          modal: {
            displayDetails: '显示详细结果',
            resetButtonTitle: '清空搜索',
            backButtonTitle: '关闭搜索',
            noResultsText: '未找到相关结果',
            footer: {
              selectText: '选择',
              selectKeyAriaLabel: '回车键',
              navigateText: '切换结果',
              navigateUpKeyAriaLabel: '向上方向键',
              navigateDownKeyAriaLabel: '向下方向键',
              closeText: '关闭',
              closeKeyAriaLabel: '退出键'
            }
          }
        }
      }
    },
    footer: {
      message: 'Built for the Service Forge project.',
      copyright: 'Released as project documentation.'
    },
    editLink: {
      pattern: 'https://github.com/svcforge/docs/edit/main/docs/:path',
      text: '编辑此页'
    },
    docFooter: {
      prev: '上一页',
      next: '下一页'
    },
    outline: {
      label: '本页内容',
      level: [2, 3]
    },
    lastUpdated: {
      text: '最后更新'
    }
  }
})
