# Roamance · Find your way, make it yours.

![Roamance 界面预览](docs/preview.png)

基于 **Next.js 15 + React 19 + Tailwind CSS + Leaflet** 打造的杂志感中 / 英 / 德三语 AI 旅行规划网站。

## 核心功能

- **中 / 英 / 德三语 & 多币种（CNY / EUR / USD / JPY）**：全界面、行程生成、预算换算与分享导出支持无缝切换。
- **40+ 热门精选城市 + 全球任意城市实时发现**：覆盖京都、东京、巴黎、布达佩斯、纽约、北京、首尔、大理、罗马、伦敦、柏林等经典地标，并支持单城与 2–3 城多城联游规划。
- **真实地标实景配图 + 交互式地图联动**：站点卡片、多日总览看板与地图路线实时联动，支持酒店锚点、顺路优化、手动加景点与跨天拖拽排序。
- **出行智能护航**：实时天气与黄金/蓝调摄影时刻、雨天一键切换室内行程、闭馆日红标预警、行中打卡模式、机酒离线凭证卡与双向预算同步。
- **多种分享与导出**：可打开的交互式行程链接（`#trip=...`）、高清长图/拍立得海报 PNG、手机日历 `.ics`、Markdown、`.roamance.json` 备份与打印/PDF。

## 技术栈

- **前端**：Next.js 15（App Router）+ React 19 + TypeScript + Tailwind CSS 4 + Leaflet + lucide-react
- **AI 接入**：OpenAI 兼容协议，统一对接 DeepSeek / OpenAI / Gemini / 通义千问 / Kimi / 硅基流动 / OpenRouter；未配置 Key 时自动降级为内置规划引擎
- **数据与导出**：localStorage 持久化、URL Hash 行程分享、Canvas 海报、RFC 5545 `.ics` 日历、Markdown / JSON 导出
- **工程化**：9 个服务端 API 路由、中 / 英 / 德 i18n、PWA（manifest + Service Worker 离线缓存）

## 项目结构

```
src/
├─ app/           页面与 9 个 API 路由（chat / generate / weather / rainy-mode ...）
├─ components/    10 个交互组件（主工作台、地图、预算面板、行前清单、分享导出等）
├─ lib/           AI 引擎、i18n、天气情报、路线优化与导出工具
├─ data/          40+ 城市、精选行程与真实地标数据
└─ types/         TripPlan 等类型定义
```

## 本地运行方法

需要本机已安装 **Node.js 18 或以上版本**（可从 https://nodejs.org 下载 LTS 版本）。

1. 克隆仓库后进入项目目录：
   ```bash
   git clone https://github.com/1738004062guge-stack/roamance-ai-trip-planner.git
   cd roamance-ai-trip-planner
   ```
2. 安装依赖：
   ```bash
   npm install
   ```
3. 启动网站（推荐生产模式，响应更快）：
   ```bash
   npm run build && npm run start
   ```
   （如需开发调试模式，可运行 `npm run dev`）
4. 打开浏览器访问：`http://localhost:3000`

## 可选：接入真正的大模型 AI 对话

不配置 API Key 也可以直接使用全部规划功能与内置微调助手。如需接入 DeepSeek / OpenAI / Gemini / 通义千问 / Kimi 等大模型，任选以下方式之一：

- **方式 A（网页内配置）**：启动后点击页面右上角「AI 引擎」，选择服务商预设、填入 API Key 并点击「测试连接」保存（仅保存在本机浏览器，不会上传）。
- **方式 B（服务端环境变量）**：复制 `.env.example` 为 `.env.local`，填入：

  ```env
  OPENAI_API_KEY=你的密钥
  OPENAI_BASE_URL=https://api.deepseek.com/v1
  OPENAI_MODEL=deepseek-chat
  ```

  重启服务后所有访客即可默认使用 AI 大模型。

> 注意：`.env.local` 已在 `.gitignore` 中忽略，请勿将真实 API Key 提交到仓库。

## 在线体验

部署至 Vercel 后在此补充链接。
