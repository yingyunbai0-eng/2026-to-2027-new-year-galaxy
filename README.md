# 2027 · 新年星河 | New Year Galaxy

一个面向手机与桌面浏览器的静态跨年体验网站。首页呈现东京、华盛顿特区与北京的实时当地时间和 2027 倒计时；三个文化子页面分别介绍日本、美国与中国的新年习俗，并提供可参与的互动体验。

## v1.3.1 — Immersive Regional Redesign

本版本保留已通过设备实测的全球首页与 v1.2 互动逻辑，重点重设计三个国家子页面：

- **日本 · 东京**：月夜富士山、鸟居与灯笼场景；重新编排除夜之钟、初诣、御节料理、门松与镜饼；保留御神签互动。
- **美国 · 华盛顿特区**：国家广场、华盛顿纪念碑与国会大厦夜景；重新呈现午夜倒数、Auld Lang Syne、个人计划与社区庆祝；保留本地目标清单。
- **中国 · 北京**：故宫宫殿、红灯笼与烟花场景；用两条时间线区分公历元旦与农历春节；保留春联生成与复制。

所有新增视觉均为仓库内 SVG/CSS，不依赖外部图片 CDN 或第三方运行时。互动数据保存在访客当前浏览器中。

## 文件结构

```text
index.html                 # 全球首页（保留 v1.2 已验收版本）
japan.html                 # 日本文化页面（v1.3 重设计）
usa.html                   # 美国文化页面（v1.3 重设计）
china.html                 # 中国文化页面（v1.3 重设计）
style.css                  # 全球首页样式
regions.css                # 三个国家页面样式（v1.3）
app.js                     # 全球首页交互
region.js                  # 三地时间与国家页面互动
scene-japan.svg            # 日本原创矢量场景
scene-usa.svg              # 美国原创矢量场景
scene-china.svg            # 中国原创矢量场景
favicon.svg                # 站点图标
```

> 当前 GitHub 仓库采用扁平根目录结构，因此 HTML/CSS/JS/SVG 文件都位于仓库根目录。不要把它们随意移动到子文件夹，除非同时更新资源引用路径。

## 本地预览

在项目根目录运行：

```bash
python -m http.server 8000
```

然后打开 `http://localhost:8000`。

## GitHub Pages

仓库 Settings → Pages：

- Source: Deploy from a branch
- Branch: `main`
- Folder: `/(root)`

保存后等待 Pages 部署完成。网站入口为：

`https://yingyunbai0-eng.github.io/2026-to-2027-new-year-galaxy/`

## 隐私说明

- 新年目标保存在当前浏览器 `localStorage`，不会自动上传。
- 御神签与春联为本地生成的文化互动，不代表真实神社签文或传统名家作品。
- 回忆照片等首页数据仍按首页现有本地存储逻辑处理。

## 技术

原生 HTML、CSS、JavaScript、SVG、Canvas 与 Web Audio API。无构建步骤、无框架依赖、无服务端账号系统。

## License

MIT License. See [LICENSE](LICENSE).

## v1.3.1 更新
首页时钟和三个城市文化入口统一按照英文城市名称 A–Z 排序：Beijing → Tokyo → Washington, D.C.。


## v1.4 — Around the World
Eight destinations are listed alphabetically by English city name: Beijing, Berlin, London, Moscow, Paris, Sydney, Tokyo and Washington, D.C. Each destination has its own local-time countdown and cultural page.
