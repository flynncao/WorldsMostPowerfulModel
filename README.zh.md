<p align="center">
  <img src="./public/memes/example1.png" alt="Powerful Model Meme Tracker 参考梗图" width="360" />
</p>

# Powerful Model Meme Tracker

[![Version](https://img.shields.io/badge/version-v0.0.1-111111?style=flat-square)](https://github.com/)
[![Vite](https://img.shields.io/badge/Vite-8.1-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Zero runtime deps](https://img.shields.io/badge/runtime_deps-0-16a34a?style=flat-square)](package.json)

一个快速的单页梗图追踪器，用红色的 "You're here*" 标记指出当前来自主要实验室的高排名 AI 模型。

应用会在页面加载时请求 OpenRouter 公共模型端点，对追踪的 provider 进行排名，并在一条弧线排布的 provider logo 上标出赢家：没有仪表盘，没有爬虫，也没有对比表。

## 功能

- **弧线布局**：默认视图渲染一条动态计算的弧线，排布全部 10 个追踪 provider 的 logo（取代旧的固定 5 模型网格）。
- **地区视图**：**All models** / **US models** / **Chinese models** 标签页过滤弧线，并同步到 `?view=all|us|cn`（默认 `all`）。
- **三级过滤**：地区标签页 → provider 芯片（切换单个 provider，无需重新请求）→ 排名指标选择器（重新请求并重新排名，同步到 `?sort=`）。
- **始终可见的标记**：红色标记落在活动名单中作者排名最高的模型上；如果没有匹配（或请求失败），则回退到第一个可见 provider —— 只有所有芯片都关闭时标记才会隐藏。
- **悬停详情**：在有排名数据时显示获胜模型的 id、输入/输出模态和 token 价格。
- **PNG 下载**：将当前弧线视图（基线、可见 provider、赢家上的红色标记）导出为 `powerful-model-arc-{view}-{sort}.png`。
- **可编辑布局**：本地 `?editor=1` 模式仍然渲染经典 5 模型梗图，箭头/模型编辑功能保持不变。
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

编辑器模式仍然渲染经典 5 模型梗图（箭头 + 固定网格），而不是弧线视图。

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

每次页面加载时，应用会用当前选中的排序方法请求全部 10 个追踪作者。默认请求：

```text
https://openrouter.ai/api/v1/models?sort=coding-high-to-low&model_authors=openai,anthropic,google,x-ai,deepseek,moonshotai,z-ai,tencent,xiaomi,minimax
```

切换排序选择器会更新 URL 中的 `?sort=...`，并立即重新请求赢家。支持 OpenRouter 文档中的模型排序值，以及 `coding-high-to-low` 和 `intelligence-high-to-low`。

切换地区标签页或切换 provider 芯片时，会从缓存的响应中重新推导赢家，不会发起新的网络请求。赢家是排名列表中第一个作者（模型 id 前缀）位于当前活动名单内的模型：

| 作者 slug | 名称 | 地区 |
| --- | --- | --- |
| `openai` | ChatGPT | US |
| `anthropic` | Claude | US |
| `google` | Gemini | US |
| `x-ai` | Grok | US |
| `deepseek` | DeepSeek | CN |
| `moonshotai` | Moonshot AI | CN |
| `z-ai` | Z.ai | CN |
| `tencent` | Tencent | CN |
| `xiaomi` | Xiaomi | CN |
| `minimax` | MiniMax | CN |

如果没有任何排名模型匹配当前活动名单（或请求失败），标记会按注册表顺序回退到第一个可见 provider，且不显示悬停提示。只有当所有 provider 芯片都被关闭时，标记才会隐藏。

## 项目结构

```text
.
├── public/
│   ├── companies/          # 浏览器可访问的中国 provider logo 资源
│   ├── memes/              # 应用和 README 使用的参考梗图
│   └── popular_models/     # 浏览器可访问的模型 logo 资源
├── src/
│   ├── app.ts              # 弧线视图、过滤器、OpenRouter 请求、导出、编辑器逻辑
│   ├── styles.css          # 弧线布局、页面框架、编辑器控件、响应式规则
│   └── config/
│       ├── anchors.ts      # 经典梗图模型元数据（编辑器模式）
│       ├── arcLayout.ts    # 弧线位置计算和 SVG 基线 path 构建
│       ├── arrow-paths.json
│       ├── arrowPaths.ts   # 箭头类型和 SVG path 辅助函数
│       ├── canvas.ts
│       ├── model-layout.json
│       └── providers.ts    # 带地区元数据的 provider 注册表
├── vite.config.ts          # 仅开发环境使用的 JSON 保存端点
└── package.json
```

## 自定义

### 调整箭头曲线

使用 `?editor=1`，切换到 **Arrows**，拖动控制点并保存。JSON 使用现有的 SVG `viewBox="0 0 1000 1000"` 坐标系。

### 调整模型位置

使用 `?editor=1`，切换到 **Models**，拖动每个组合、调整宽度并保存。JSON 存储归一化的 `x`、`y` 和 `width` 值。

### 添加新的 Provider

要在弧线上追踪新的 provider：

1. 在 `public/companies/` 下添加 logo。
2. 在 `src/config/providers.ts` 中添加注册表条目 —— `id` 必须等于 OpenRouter 作者 slug，注册表顺序同时决定弧线排布顺序和回退优先级。

弧线位置由索引/数量动态计算，无需手动调整布局。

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
