# 📱 Cal AI 小程序页面流程说明

## 🚀 启动流程

### 1. 应用启动
- **入口页面**: `pages/login/login` (登录页面)
- **启动逻辑**: 检查用户登录状态
- **页面顺序**: app.json 中 pages 数组的第一个页面

### 2. 登录流程
```
启动应用 → 登录页面 → 微信授权 → 获取用户信息 → 跳转首页
```

### 3. 主要页面导航
```
首页 (TabBar)
├── 进展页面 (TabBar)
├── 添加食物 (TabBar)
│   ├── 拍照识别
│   ├── 食物搜索
│   └── 手动输入
├── 运动页面 (TabBar)
└── 设置页面 (TabBar)
    └── 饮水追踪
```

## 📋 页面配置说明

### app.json 页面顺序
```json
{
  "pages": [
    "pages/login/login",      // 🔐 登录页面 (启动页)
    "pages/home/home",        // 🏠 首页 (TabBar)
    "pages/add-food/add-food", // ➕ 添加食物 (TabBar)
    "pages/photo-recognition/photo-recognition", // 📸 拍照识别
    "pages/food-search/food-search", // 🔍 食物搜索
    "pages/progress/progress", // 📈 进展统计 (TabBar)
    "pages/exercise/exercise", // 🏃 运动记录 (TabBar)
    "pages/water-tracking/water-tracking", // 💧 饮水追踪
    "pages/settings/settings", // ⚙️ 设置页面 (TabBar)
    "pages/test/test"         // 🧪 测试页面 (开发用)
  ]
}
```

### TabBar 配置
```json
{
  "tabBar": {
    "list": [
      { "pagePath": "pages/home/home", "text": "首页" },
      { "pagePath": "pages/progress/progress", "text": "进展" },
      { "pagePath": "pages/add-food/add-food", "text": "添加" },
      { "pagePath": "pages/exercise/exercise", "text": "运动" },
      { "pagePath": "pages/settings/settings", "text": "设置" }
    ]
  }
}
```

## 🔄 页面跳转逻辑

### 1. 登录页面 (login/login.js)
```javascript
// 登录成功后跳转到首页
wx.switchTab({
  url: '/pages/home/home'
});
```

### 2. 首页 (home/home.js)
```javascript
// 检查登录状态
if (!AuthService.checkLoginStatus()) {
  wx.reLaunch({
    url: '/pages/login/login'
  });
}
```

### 3. 其他页面认证检查
所有需要登录的页面都应该在 `onLoad` 中检查登录状态：
```javascript
onLoad: function (options) {
  if (!AuthService.checkLoginStatus()) {
    wx.reLaunch({
      url: '/pages/login/login'
    });
    return;
  }
  // 页面逻辑...
}
```

## 🧪 测试页面说明

### 测试页面位置
- **文件路径**: `pages/test/test`
- **页面顺序**: 最后一个 (不影响正常启动)
- **用途**: API 连接测试，开发调试

### 访问测试页面
1. **开发期间**: 可以临时将测试页面移到第一位
2. **正常使用**: 通过页面跳转访问
   ```javascript
   wx.navigateTo({
     url: '/pages/test/test'
   });
   ```

## 🔧 开发调试

### 临时启动测试页面
如果需要直接启动测试页面进行调试：

1. **临时修改 app.json**:
   ```json
   "pages": [
     "pages/test/test",  // 临时放在第一位
     "pages/login/login",
     // ... 其他页面
   ]
   ```

2. **调试完成后恢复**:
   ```json
   "pages": [
     "pages/login/login", // 恢复正常顺序
     // ... 其他页面
     "pages/test/test"    // 移到最后
   ]
   ```

### 开发环境配置
```javascript
// 在 app.js 中可以添加开发环境判断
App({
  onLaunch: function () {
    // 开发环境直接跳转到测试页面
    if (wx.getAccountInfoSync().miniProgram.envVersion === 'develop') {
      // 可以在这里添加开发环境的特殊逻辑
    }
  }
});
```

## 📱 用户体验流程

### 首次使用
```
1. 打开小程序 → 登录页面
2. 点击微信登录 → 授权确认
3. 登录成功 → 自动跳转首页
4. 显示 TabBar → 可以正常使用
```

### 再次使用
```
1. 打开小程序 → 登录页面
2. 检查登录状态 → 已登录
3. 自动跳转首页 → 显示用户数据
```

### 登录过期
```
1. 使用功能时 → 检测到登录过期
2. 自动跳转登录页 → 重新登录
3. 登录成功 → 返回之前页面
```

## 🛠️ 故障排除

### 问题1: 启动显示测试页面
**原因**: `pages/test/test` 在 app.json 的 pages 数组第一位
**解决**: 将登录页面移到第一位

### 问题2: TabBar 不显示
**原因**: 当前页面不在 TabBar 配置中
**解决**: 确保从登录页面跳转到 TabBar 页面

### 问题3: 页面跳转失败
**原因**: 页面路径错误或页面未在 app.json 中注册
**解决**: 检查页面路径和 app.json 配置

---

**当前状态**: ✅ **页面配置已修复，登录页面为启动页**

**测试建议**: 重新编译小程序，验证启动流程正常