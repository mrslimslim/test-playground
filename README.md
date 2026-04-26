## 双品牌 iPhone 点餐页

一个纯静态的移动端点餐演示页，默认以 iPhone 视口体验优先，桌面端居中展示手机预览。

页面顶部新增品牌 Tab，可在 `KFC 风格` 与 `麦当劳风格` 两个 iPhone 页面之间切换。麦当劳页包含金拱门视觉、麦乐送促销、热卖菜单、会员积分、禁用售罄态和模拟购物袋交互。

### 运行方式

直接打开 `index.html` 即可，或在仓库根目录启动一个本地静态服务，例如：

```bash
python3 -m http.server 8080
```

然后访问 `http://localhost:8080`。

### 演示状态

- 默认：正常加载、品牌 Tab 切换与点餐交互
- `?demo=error`：KFC 菜单错误态

示例：`http://localhost:8080/?demo=error`
