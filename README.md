# 司宇萌 · 个人作品集网站

零构建多页面静态个人作品集网站（兼容本地直接双击 `file://` 打开与 GitHub Pages 部署），直接打开 [index.html](./index.html) 即可浏览。

## 目录结构

- [index.html](./index.html)：作品集首页（全屏深松青灰水豚视觉 Hero + 鼠标视差联动 + 高斯模糊引语 + 打字机开场白 + 胶囊操作按钮，下方衔接 Vibe Coding `2 × 2` 视觉封面卡片、实习小结、延展、个人简介与 `⌘K` 命令面板）
- [assets/images/](./assets/images/)：定制视觉资源（`capybara-hero.jpg` 全屏摄影棚水豚主视觉、`cover-12345.jpg` 12345 玻璃架构封面）
- [project.html](./project.html)：独立项目详情页（按 `?id=project-12345` / `project-deadstop` / `project-canvas` / `project-fangnale` 动态渲染，支持顶部/底部无缝切换项目与日夜主题同步）
- [internship.html](./internship.html)：独立实习复盘页（按 `?id=intern-travel` / `intern-nl2sql` 动态渲染，采用精简脱敏的 **WHY 背景需求 / HOW 个人贡献 / WHAT 成果与复盘** 三段式结构）
- [assets/data.js](./assets/data.js)：全站共享数据源（集中维护个人信息、4 个项目概览与深度复盘、2 段脱敏实习复盘及延展内容）
- [assets/styles.css](./assets/styles.css)：全站共享设计系统（柔和暖白日间 + 深靛黑夜间 + 克制鲜活多色模块点缀）
- [assets/detail.css](./assets/detail.css) & [assets/project-detail.js](./assets/project-detail.js)：项目独立详情页排版、四套内置实时交互试玩与深度案例目录逻辑
- [assets/internship.css](./assets/internship.css) & [assets/internship-detail.js](./assets/internship-detail.js)：实习复盘页极简 WHY / HOW / WHAT 三段式排版与渲染逻辑

## 三大核心模块

1. **01 / Vibe Coding**（首页 `2 × 2` 四宫格精简概览 → 点击进入独立详细介绍页，前两项标注为**核心项目**）
   - **01 · 12345 政务热线工单智能 Agent（核心项目）**：挂载在线演示 `https://symwssy.github.io/12345-demo` 与源码仓库，详情页内置三阶段固定 DAG 控制平面交互模拟。
   - **02 · 《末日便利店：迁徙与死守》（Deadstop Mart v2，核心项目）**：详情页内置第一人称防弹柜台异能者明牌博弈试玩（含连续两次未得晶核第三次保底机制）。
   - **03 · Canvas Platform · 字节跳动训练营画布编辑器**：挂载在线演示 `https://d1rection.github.io/canvas-platform/` 与源码仓库 `https://github.com/D1rection/canvas-platform`，详情页内置 DragTool / ScaleTool / RotateTool 交互变换试玩。
   - **04 · 「放哪了」物品位置备忘小程序（V0.4 本地版）**：详情页内置口语句式解析、筛选与借出/归位交互试玩。
2. **02 / 实习小结**
   - **无锡快讯智造有限公司 · 产品实习生（2026.01–2026.03）**：智能差旅报销 Agent（意图识别 `65%→86%`、响应时间 `30s→15s`、政策问答与偏好记忆 `95%`）。
   - **广州天枰科技有限公司 · 产品实习生（2025.09–2025.11）**：自然语言智能问数（字段召回率 `72%→93%`、字段准确率 `18%→43%`、单库/多库 SQL 执行准确率 `81% / 67%`）。
   - 配套核心成果卡片与 3 篇可弹窗阅读的深度实习复盘。
3. **03 / 延展**
   - **独立商业化内容创作（累计收益 10W+）** 与 **正在尝试运营的知识类小红书账号（0 → 1）**，配套 3 篇跨界思考笔记与「此刻推进」。

## 快速自定义

只需编辑 [assets/data.js](./assets/data.js) 中的 `window.PORTFOLIO_DATA`：
- `profile`：已对齐简历中的教育背景、专业技能与联系邮箱（`18188626327@163.com`）。
- `extensionHighlights[]`：后续可补充小红书主页链接或阶段运营数据。
