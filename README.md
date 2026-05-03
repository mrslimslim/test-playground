# Astra Showcase

一个苹果官网风格的静态产品展示页。页面主体使用原生 HTML、CSS 和少量 JavaScript 实现，包含首屏展示、产品矩阵、重点产品横幅与服务入口。

## 本地使用

```bash
npm install
npm start
```

默认地址为 `http://localhost:4173`。也可以直接打开 `index.html` 预览静态页面。

## 验证命令

```bash
npm run lint
npm test
npm run build
```

- `lint`：执行静态结构、可访问性、资源引用和调试代码检查。
- `test`：执行与 `lint` 相同的验证，并额外确认页面主体结构满足展示页要求。
- `build`：先执行验证，再将静态资源复制到 `dist/`。

## 交付说明

主要改动文件：

- `index.html`：静态展示页结构、首屏、产品矩阵、重点展示区与服务入口。
- `styles.css`：苹果官网风格视觉、桌面/移动端响应式布局、焦点态与降级动效处理。
- `main.js`：滚动导航状态与页脚年份同步。
- `assets/*.svg`：页面使用的轻量产品视觉素材。
- `scripts/*.mjs`：本地静态服务、构建复制与结构验证脚本。

已执行验证：

- `npm install`
- `npm run lint`
- `npm test`
- `npm run build`
- `npm start`，当前环境中 `PORT=3700` 被占用时会自动回退到后续可用端口。

## 已知限制

- 页面为静态展示页，导航和购买链接均为页内锚点或演示入口。
- 产品图片为本仓库内的轻量 SVG 视觉素材，不对应真实商品摄影。
- 浏览器截图验证依赖系统 Chromium 运行库；当前容器缺少 `libglib-2.0.so.0` 且无法无密码安装系统依赖，因此本次以本地服务响应、构建、静态结构和响应式 CSS 检查作为替代验证。
