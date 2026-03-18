# AI Guiding System Frontend

基于 `Vue 3 + TypeScript + Vite` 的智慧导览前端项目，围绕博物馆/遗址类场景构建了一个 AI 导览界面原型。项目包含首页对话入口和详情信息页两个独立入口，用于展示导览简介、路线规划、空间地图、展品亮点与 AR 导览等模块。

## 项目亮点

- 多页面前端结构：`index.html` 为主入口，`details.html` 为信息详情页。
- AI 导览交互：首页支持输入导览意图，并根据关键词切换推荐模块。
- 路线编排：内置经典、亲子、研究三类游览路线。
- 空间地图：支持楼层切换、路线联动、展区聚焦与模拟热力展示。
- 模块化信息展示：包含导览简介、行程脉络、空间地图、展品亮点、AR 运行视图等组件。
- 本地持久化：使用 `@vueuse/core` 的 `useStorage` 保存路线、模块和历史记录等状态。
- 响应式界面：适配桌面端与移动端，包含滚动显现动效。

## 技术栈

- Vue 3
- TypeScript
- Vite
- Tailwind CSS 4
- VueUse

## 页面说明

### 1. 首页 `index.html`

首页模拟 AI 导览助手的主对话界面，主要功能包括：

- 输入游客导览需求并触发模块推荐
- 查看与复用历史对话
- 快速进入简介、行程、地图、展品、AR 等详情模块

### 2. 详情页 `details.html`

详情页用于集中展示导览信息，主要包括：

- 导览简介模块
- 行程脉络模块
- 空间地图模块
- 展品介绍模块
- AR 空间模块
- 路线选择与访客画像侧边信息

## 目录结构

```text
.
├─ public/                    静态资源
├─ src/
│  ├─ adapters/              数据适配层
│  ├─ components/
│  │  ├─ modules/            业务模块组件
│  │  └─ MultiColumnShell.vue
│  ├─ composables/           组合式状态逻辑
│  ├─ data/                  模拟地图与展馆数据
│  ├─ directives/            自定义指令
│  ├─ types/                 TypeScript 类型定义
│  ├─ App.vue                首页应用
│  ├─ DetailsApp.vue         详情页应用
│  ├─ main.ts                首页入口
│  ├─ details-main.ts        详情页入口
│  └─ style.css              全局样式
├─ details.html              详情页 HTML 入口
├─ index.html                首页 HTML 入口
├─ package.json
└─ vite.config.ts
```

## 本地运行

### 环境要求

- Node.js 18 及以上
- npm 9 及以上

### 安装依赖

```bash
npm install
```

### 启动开发环境

```bash
npm run dev
```

启动后可在浏览器访问本地 Vite 开发地址，首页和详情页会通过多页面入口分别加载。

## 构建与预览

### 生产构建

```bash
npm run build
```

构建产物输出到 `dist/` 目录。

### 本地预览构建结果

```bash
npm run preview
```

## 状态与数据说明

- 当前导览数据与地图数据为前端内置的模拟数据。
- `useAgentUi.ts` 负责统一管理模块选择、路线切换、颜色主题、历史记录和导览输入逻辑。
- `jinshaMuseumMap.ts` 提供展馆楼层、展区和推荐路线等演示数据。

## 适用场景

该项目适合作为以下场景的前端原型或课程设计基础：

- 智慧博物馆导览系统
- AI 文旅导览交互界面
- 多页面 Vue 前端课程项目
- 空间可视化与路线规划演示系统

## 后续可扩展方向

- 接入真实大模型问答接口
- 接入真实讲解员预约与排班接口
- 增加用户登录、权限和收藏能力
- 对接真实场馆 GIS/地图数据
- 加入语音导览、AR 识别与推荐算法

## 常用命令

```bash
npm run dev
npm run build
npm run preview
```

## 仓库说明

如果需要发布到 GitHub Pages、Vercel 或 Netlify，可直接基于 `dist/` 目录进行部署；如果后续存在子路径部署需求，可进一步在 `vite.config.ts` 中补充 `base` 配置。
