<p align="center">
  <img src="./public/memes/example1.png" alt="Powerful Model Meme Tracker 参考梗图" width="360" />
</p>

# Powerful Model Meme Tracker

[![Version](https://img.shields.io/badge/version-v0.0.1-111111?style=flat-square)](https://github.com/)
[![Vite](https://img.shields.io/badge/Vite-8.1-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Zero runtime deps](https://img.shields.io/badge/runtime_deps-0-16a34a?style=flat-square)](package.json)

一个快速的单页梗图追踪器，用红色的 "You're here" 标记指出当前来自主要实验室的高排名 AI 模型。

应用会在页面加载时请求 OpenRouter 公共模型端点，将返回结果顶部模型的 provider 映射到本地梗图素材，并把体验保持在图片梗本身：没有仪表盘，没有爬虫，也没有对比表。

## 功能

- **梗图优先布局**：使用本地模型图片，尽量贴近 "world's most powerful model" 参考梗图。
- **实时赢家标记**：根据 OpenRouter 返回的首个已支持 provider 移动红色标记。
- **排序选择器**：切换 OpenRouter 的 `sort` 方法，并立即重新请求当前赢家。
- **悬停详情**：显示获胜模型的 id、输入/输出模态和 token 价格，不重排梗图主体。
- **可编辑布局**：本地 `?editor=1` 模式可调整箭头曲线以及模型图片/文字位置。
- **静态部署**：Vite 构建产物可部署到任意静态站点托管服务。

> [!NOTE]
> 排名来源刻意保持简单：v1 将 OpenRouter 当前选中的 `sort` 返回顺序视为权威来源。默认值是 `sort=coding-high-to-low`。

## 快速开始

### 前置要求

- [Node.js](https://nodejs.org/) 20 或更高版本
- npm

### 安装

```bash
npm install
```

### 本地运行

```bash
npm run dev
```

打开 Vite 输出的本地地址，通常是：

```text
http://localhost:5173/
```

### 构建

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 布局编辑器

通过以下地址打开编辑器：

```text
http://localhost:5173/?editor=1
```

编辑器支持两种模式：

- **Arrows**：拖动 Bezier 控制点来调整箭头曲线。
- **Models**：拖动绑定的模型图片 + 介绍文字组合，用宽度滑块调整单个模型，或用全局缩放滑块预览所有图片尺寸。

点击 **Apply scale** 可在保存前把全局预览缩放写入各模型宽度。

在 Vite 开发服务器运行时点击 **Save file**，会把改动写入：

- `src/config/arrow-paths.json`
- `src/config/model-layout.json`

> [!IMPORTANT]
> 直接写文件是仅用于开发环境的 Vite middleware。生产构建中编辑器可以渲染，但不应被视为可写入的管理界面。

## 工作原理

每次页面加载时，应用会请求当前选中的排序方法。默认请求：

```text
https://openrouter.ai/api/v1/models?sort=coding-high-to-low&model_authors=anthropic,openai,x-ai,google,deepseek,moonshotai,z-ai,tencent,xiaomi
```

切换排序选择器会更新 URL 中的 `?sort=...`，并立即重新请求赢家。支持 OpenRouter 文档中的模型排序值，以及 `coding-high-to-low` 和 `intelligence-high-to-low`。

返回结果中的第一个模型 id 会按 provider 前缀解析，并映射到本地模型 key：

| Provider | 本地模型 |
| --- | --- |
| `openai` | `chatgpt` |
| `x-ai` | `grok` |
| `deepseek` | `deepseek` |
| `google` | `gemini` |
| `anthropic` | `claude` |

如果返回的 provider 还没有本地素材表示，标记会被隐藏，并通过屏幕阅读器状态信息说明原因。

## 项目结构

```text
.
├── public/
│   ├── memes/              # 应用和 README 使用的参考梗图
│   └── popular_models/     # 浏览器可访问的模型 logo 资源
├── src/
│   ├── app.ts              # DOM 渲染、OpenRouter 请求、编辑器逻辑
│   ├── styles.css          # 梗图布局、编辑器控件、响应式规则
│   └── config/
│       ├── anchors.ts      # 静态模型元数据和 provider 相关锚点
│       ├── arrow-paths.json
│       ├── arrowPaths.ts   # 箭头类型和 SVG path 辅助函数
│       ├── canvas.ts
│       └── model-layout.json
├── vite.config.ts          # 仅开发环境使用的 JSON 保存端点
└── package.json
```

## 自定义

### 调整箭头曲线

使用 `?editor=1`，切换到 **Arrows**，拖动控制点并保存。JSON 使用现有的 SVG `viewBox="0 0 1000 1000"` 坐标系。

### 调整模型位置

使用 `?editor=1`，切换到 **Models**，拖动每个组合、调整宽度并保存。JSON 存储归一化的 `x`、`y` 和 `width` 值。

### 添加新的 Provider

要在梗图中支持新的 provider：

1. 在 `public/popular_models/` 下添加 logo。
2. 在 `src/config/anchors.ts` 中添加静态元数据。
3. 在 `src/config/model-layout.json` 中添加布局值。
4. 在 `src/app.ts` 中添加 provider 映射。

## 部署

构建静态站点：

```bash
npm run build
```

将生成的 `dist/` 目录部署到任意静态托管服务。

> [!WARNING]
> 应用会直接从浏览器调用 OpenRouter。如果 CORS、限流或部署策略成为问题，可以添加一个很小的 serverless proxy，只转发当前配置的公共端点。

## 脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | 类型检查并构建生产 bundle |
| `npm run preview` | 本地预览已构建应用 |
