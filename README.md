# 2027 · 新年星河 | New Year Galaxy

> Current release: **v1.2 — Regional Experience Upgrade**

一个面向手机与桌面浏览器的全球跨年互动网页。首页提供东京、华盛顿特区与北京的时钟和跨年倒计时，并可进入日本、美国和中国的新年文化主题页面。

> 设计概念图：[`concept-preview.png`](concept-preview.png)。这是视觉参考图，不是实际运行截图。

## 在线体验

启用 GitHub Pages 后，网站地址通常为：

`https://<你的GitHub用户名>.github.io/<仓库名>/`

## v1.2 升级内容

- 三个文化页面增加各自的原创 SVG 夜景背景与主题动效。
- 日本：御神签结果增加签运等级、祝福与行动建议。
- 美国：按主题生成可执行的新年目标，支持本地保存、完成标记和删除。
- 中国：按祝愿主题生成原创春联，支持复制分享。
- 首页北京入口改用 🧧 图标，避免浏览器把单字“福”翻译成英文后撑破图标容器。
- 对按钮焦点、移动端布局、无障碍提示和减少动态效果偏好作了补充。

## 页面

- `index.html`：全球首页、三地时钟与倒计时、烟花及互动入口。
- `japan.html`：日本新年文化主题页。
- `usa.html`：美国新年文化主题页。
- `china.html`：中国新年文化主题页。

## 本仓库文件布局

本仓库采用**扁平目录结构**：HTML、CSS、JavaScript 和图标文件都放在仓库根目录。请不要只上传 HTML 文件，也不要把 CSS/JS 文件改名。

```text
.
├── index.html
├── japan.html
├── usa.html
├── china.html
├── style.css
├── regions.css
├── app.js
├── region.js
├── scene-japan.svg
├── scene-usa.svg
├── scene-china.svg
├── favicon.svg
├── concept-preview.png
├── README.md
├── CHANGELOG.md
├── START-HERE.txt
├── LICENSE
└── .nojekyll
```

## 本地运行

把 ZIP 完整解压后，在项目目录运行：

```bash
python -m http.server 8000
```

然后访问 `http://localhost:8000`。也可以使用 VS Code 的 Live Server。

## 发布到 GitHub Pages

1. 将本 ZIP 解压。
2. 进入解压后的 `2027-new-year-galaxy` 文件夹。
3. 将**文件夹内的全部文件**上传到仓库根目录，保留此 README、LICENSE 和 `.nojekyll`。
4. 在 GitHub 仓库打开 **Settings → Pages**。
5. 在 **Build and deployment** 下选择 **Deploy from a branch**。
6. Branch 选择 `main`，目录选择 `/(root)`，保存。
7. 等待 GitHub Pages 部署完成，再打开页面给出的网址。

## 时区说明

- 东京：`Asia/Tokyo`
- 华盛顿特区：`America/New_York`
- 北京：`Asia/Shanghai`

使用 IANA 时区标识计算当地时间，避免将华盛顿时间永久写死为 UTC−5。

## 文化互动

- 日本页面：御神签风格的随机祝福体验（仅供互动，不代表真实神社签文）。
- 美国页面：按学习、健康、关系或创造主题生成新年目标，并可在本机保存、标记完成或删除。
- 中国页面：按祝愿主题生成原创春联，并复制分享。
- 三地页面使用独立的本地 SVG 场景插画，不依赖外部图片 CDN。

## 隐私

页面中的浏览器本地保存功能只保存在访客自己的浏览器中，不会自动上传到本项目服务器。请不要在公共设备上保存敏感内容。

## License

MIT License，详见 [`LICENSE`](LICENSE)。

---

Made with curiosity and JavaScript. 新年快乐！
