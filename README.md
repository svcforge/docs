# Service Forge Docs

这是 `service-forge` 框架与 `svcforge-gateway` 网关的文档站，使用 VitePress 构建。

## 本地开发

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

构建产物会输出到：

```text
docs/.vitepress/dist
```

## 内容结构

```text
docs/
├── index.md
├── gateway/                 # 独立的网关导航和使用文档
├── guide/
│   ├── getting-started.md
│   ├── architecture.md
│   ├── cli.md
│   ├── runtime-components.md
│   ├── configuration.md
│   └── extension.md
└── reference/
    ├── project-structure.md
    └── troubleshooting.md
```
