# Changelog

## v1.5.0 — Global Relay 丰富大改版
- 跨年后状态：每城到当地 2027-01-01 00:00 后倒计时切换为「已跨年 🎆 Happy New Year」，绝不显示负数；首页「下一场新年庆典」自动推进到下一座未跨年城市（柏林/巴黎同刻并列），八城全跨完显示全球收官状态。
- 到点庆祝：跨年瞬间触发全屏彩带（Canvas）+ 原有烟花与庆祝弹窗，卡片金色呼吸光晕；跨年后 1 小时内打开页面也会庆祝一次；尊重 prefers-reduced-motion。
- 全球跨年接力时间轴：首页新增接力进度条与八城节点（悉尼→东京→北京→莫斯科→柏林/巴黎→伦敦→华盛顿），标注已跨年/下一场/等待中与上海时间时刻。
- 每城名片：首页时钟卡与城市页时间卡新增当地语言新年祝福与一句跨年习俗（С Новым годом、Frohes neues Jahr、Bonne année、あけましておめでとう 等）。
- 分享海报：首页按钮用 Canvas 生成 1080×1350 分享图（标题、下一场城市与倒计时、八城接力表）并下载 PNG。
- 整点钟声开关（默认关，WebAudio 合成钟声，无外部音频）；城市页新增星空背景动态。
- 新增 galaxy-plus.js / galaxy-plus.css 增强层，纯静态无外部 CDN；保留已验证的八城 IANA 时区倒计时逻辑、首页 A–Z 排序与原有互动。支持 ?mock=ISO时间 预览跨年状态。
- 修复装饰层导致的横向溢出（overflow-x: clip）。

## v1.3.1 — Homepage City A–Z Sorting
- 首页三地时钟按英文城市名称 A–Z 排序：Beijing → Tokyo → Washington, D.C.
- 首页三个文化入口同步调整为相同顺序，保证浏览与选择体验一致。
- 仅修改首页 `index.html` 与版本说明；三地子页面、时区逻辑和互动功能均保持不变。


## v1.3 — Immersive Regional Redesign
- 重设计 Japan、USA、China 三个国家子页面的首屏、文化卡片、互动体验布局与页脚。
- 新增三个原创高分辨率 SVG 夜景场景，全部本地托管。
- 保留 v1.2 的御神签、美国目标清单、春联生成和复制功能所依赖的 DOM ID。
- 优化手机端单列布局、文本排版、键盘焦点和减少动态效果偏好。
- 保留 v1.2 全球首页、首页脚本和主样式作为稳定基线。

## v1.2 — Regional Experience Upgrade
- 为三个地区页增加互动体验：御神签、新年目标、春联生成。
- 增加三地本地 SVG 主题场景。


## v1.4.0 — Around the World
- Expanded homepage city clocks and destination cards to eight cities, sorted A–Z by English city name.
- Added London, Paris, Moscow, Berlin and Sydney regional pages with local time-zone countdowns and cultural introductions.
- Retained Beijing, Tokyo and Washington pages and their existing interactive experiences.
- Added lightweight wish-prompt interactions for the five new destinations.
- Added local SVG scene assets; no external image CDN required.
