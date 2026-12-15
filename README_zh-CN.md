[English](README.md) | [简体中文](README_zh-CN.md)

# uptimeflare-ui

[UptimeFlare](https://github.com/lyc8503/UptimeFlare) 的前端重制版。UptimeFlare 是运行在 Cloudflare Workers 上的 Serverless 监控与状态页方案。

监控引擎、配置格式和部署流程与上游完全一致，只重做了 UI 层：移除 Mantine，改用一套自包含的 CSS 设计系统——slate 色板、分组监控卡片、可用率条与心跳条，明暗两套语义色各自独立。

基于 [lyc8503](https://github.com/lyc8503) 的 UptimeFlare，Apache-2.0 许可。保留了上游完整提交历史，后续可以合并上游更新。

## 截图

浅色主题：

![浅色主题](docs/desktop.png)

深色主题：

![深色主题](docs/desktop-dark.png)

## 改了什么

- 设计系统集中在 `styles/global.css`，UI 层不再依赖组件库
- 粘性毛玻璃头部：站点标题、可选描述、导航链接，以及三态主题切换（跟随系统 / 浅色 / 深色），选择持久化到 `localStorage`
- 状态横幅按整体状态着色，附正常 / 异常 / 维护计数与状态胶囊
- 监控按分组渲染成分区，双列卡片网格，每组显示在线数量
- 每张卡片包含：状态圆点、名称、协议标签、可用率百分比、90 天可用率条、最近检查心跳条、最后检查时间与均值 / P95 延迟、响应时间曲线
- 可用率格子悬停显示当日可用率与故障时长，支持键盘聚焦，回车打开故障详情弹窗（Esc 关闭）
- 语义色用 CSS 变量承载，明暗各一套；切换主题时图表同步换色
- 故障历史页重做，带月份导航与监控筛选
- 新增 `pageConfig.description`，用于头部副标题

## 功能

继承自上游：

- 最多 50 个 1 分钟精度的检查，支持 HTTP/HTTPS/TCP 端口监控
- 可指定全球 [310+ 城市](https://www.cloudflare.com/network/) 的监控节点
- 最多 90 天可用率历史与百分比跟踪
- 自定义请求方法、请求头、请求体；自定义期望状态码与关键字检查
- 宕机通知支持 [100+ 渠道](https://github.com/caronc/apprise/wiki) 与自定义 Webhook
- 计划维护窗口与故障历史
- 可选密码保护、CNAME 自定义域名、实时状态 JSON API
- 多语言界面：英文、简繁中文、法文、德文

## 部署

部署方式与上游一致，按 [UptimeFlare Wiki](https://github.com/lyc8503/UptimeFlare/wiki) 操作，在 `uptime.config.ts` 中配置监控项与页面选项。

本仓库基于上游 `main`，已包含 [上游安全公告](https://github.com/lyc8503/UptimeFlare/security/advisories/GHSA-36q9-v7p3-vj6v) 中 CVE-2026-29779 的修复。

## 本地开发

```bash
npm ci
npm run dev
npm run preview
```

首页从 D1 读取监控状态，纯 `next dev` 没有 Cloudflare 绑定无法渲染首页；本地完整跑通请用 `npm run preview`（构建加 `wrangler pages dev`）。故障历史页不依赖绑定，可以直接看。

不要在 `npm run dev` 运行期间执行 `npm run build`：构建会覆盖 `.next`，导致正在运行的 dev server 报错。遇到这种情况删掉 `.next` 重启即可。

## 同步上游

```bash
git remote add upstream https://github.com/lyc8503/UptimeFlare.git
git fetch upstream
git merge upstream/main
```

`components/`、`pages/`、`styles/` 已重写，合并时这些目录大概率有冲突。

## 目录说明

| 路径 | 用途 |
| --- | --- |
| `styles/global.css` | 设计变量与全部组件样式 |
| `util/color.ts` | 可用率色阶阈值，返回随主题变化的 CSS 变量 |
| `util/useThemeVar.ts` | 读取 CSS 变量并监听主题切换 |
| `components/` | 头部、状态横幅、监控卡片、状态条、图表、弹窗 |
| `pages/` | 状态页与故障历史页 |
| `worker/` | 上游监控 Worker，未改动 |
| `uptime.config.ts` | 监控项、通知、维护窗口、页面选项 |

## 许可

Apache License 2.0，与上游一致，见 [LICENSE](LICENSE)。
