## KFC 风格 iPhone 网页

一个纯静态的移动端点餐演示页，默认以 iPhone 视口体验优先，桌面端居中展示手机预览。

### 运行方式

直接打开 `index.html` 即可，或在仓库根目录启动一个本地静态服务，例如：

```bash
python3 -m http.server 8080
```

然后访问 `http://localhost:8080`。

### 演示状态

- 默认：正常加载与点餐交互
- `?demo=error`：菜单错误态

示例：`http://localhost:8080/?demo=error`
