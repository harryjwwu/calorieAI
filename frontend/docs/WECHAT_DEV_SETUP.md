# 🛠️ 微信开发者工具配置指南

## 🚨 当前登录问题解决方案

### 问题描述
微信登录失败，控制台显示以下错误：
- `wx.login` 调用失败
- 跨域请求被阻止
- API 请求失败

### 🔧 解决步骤

#### 1. 微信开发者工具设置

##### 关闭域名校验
1. 打开微信开发者工具
2. 点击右上角 **详情** 按钮
3. 在 **本地设置** 中勾选：
   - ✅ **不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书**
   - ✅ **启用调试**

##### AppID 配置
1. 在项目设置中使用测试 AppID：
   - 测试号：`wxe1234567890abcdef`
   - 或者使用：**测试号** (不填写具体 AppID)

#### 2. 网络配置

##### 确保后端服务运行
```bash
# 在 backend 目录下
npm run dev

# 确认服务运行在 http://localhost:3000
```

##### 检查 API 连接
在微信开发者工具控制台中测试：
```javascript
// 测试后端连接
wx.request({
  url: 'http://localhost:3000/health',
  success: (res) => console.log('后端连接正常:', res),
  fail: (err) => console.error('后端连接失败:', err)
})
```

#### 3. 使用测试登录

当前已配置测试登录模式，会自动：
1. 检测开发环境
2. 如果微信 API 调用失败，自动使用测试登录
3. 创建模拟用户数据
4. 跳转到首页

### 🧪 测试登录功能

#### 测试用户信息
```javascript
{
  id: 1,
  nickName: '测试用户',
  avatarUrl: 'https://via.placeholder.com/100',
  openid: 'test_openid_123',
  age: 25,
  gender: 'male',
  height: 175,
  weight: 70,
  activityLevel: 'moderate',
  dailyCalorieGoal: 2000,
  dailyWaterGoal: 2000
}
```

#### 测试步骤
1. 点击 **微信登录** 按钮
2. 系统会自动尝试微信登录
3. 如果失败，会使用测试登录
4. 成功后跳转到首页

### 🔍 调试信息

#### 控制台日志
登录过程中会输出详细日志：
```
开始登录流程...
开始微信登录...
wx.login success: {code: "xxx"}
获取到微信code: xxx
开发环境，使用测试登录
开始测试登录...
测试登录成功: {用户信息}
登录成功，跳转首页
```

#### 存储检查
登录成功后，可以在控制台检查本地存储：
```javascript
// 检查登录状态
console.log('Token:', wx.getStorageSync('token'))
console.log('用户信息:', wx.getStorageSync('cal_ai_user_info'))
console.log('登录状态:', wx.getStorageSync('cal_ai_login_status'))
```

### 🚀 生产环境配置

#### 真实微信登录配置
1. **申请微信小程序**
   - 在微信公众平台注册小程序
   - 获取真实的 AppID 和 AppSecret

2. **配置后端环境变量**
   ```bash
   # backend/.env
   WECHAT_APP_ID=your_real_app_id
   WECHAT_APP_SECRET=your_real_app_secret
   ```

3. **配置合法域名**
   - 在微信公众平台配置服务器域名
   - 添加 API 请求域名

4. **切换到生产认证服务**
   ```javascript
   // frontend/pages/login/login.js
   const AuthService = require('../../services/AuthService.js') // 使用生产版本
   ```

### 📱 常见问题解决

#### 问题1: 登录按钮无响应
**解决方案**:
1. 检查控制台错误信息
2. 确认 AuthService.test.js 文件存在
3. 重新编译项目

#### 问题2: 跳转首页失败
**解决方案**:
1. 检查 TabBar 配置
2. 确认首页文件存在
3. 检查页面路径是否正确

#### 问题3: 网络请求失败
**解决方案**:
1. 确认后端服务运行
2. 检查 API 地址配置
3. 关闭域名校验

#### 问题4: 用户信息丢失
**解决方案**:
1. 检查本地存储
2. 重新登录
3. 清除缓存后重试

### 🔄 切换登录模式

#### 开发模式 (当前)
```javascript
// frontend/pages/login/login.js
const AuthService = require('../../services/AuthService.test.js')
```

#### 生产模式
```javascript
// frontend/pages/login/login.js  
const AuthService = require('../../services/AuthService.js')
```

### 📊 登录流程图

```
开始登录
    ↓
检查微信登录能力
    ↓
调用 wx.login()
    ↓
成功? → 是 → 获取用户信息 → 调用后端API → 保存用户数据 → 跳转首页
    ↓
    否
    ↓
使用测试登录 → 创建模拟数据 → 保存到本地 → 跳转首页
```

---

**当前状态**: 🧪 **测试登录模式已启用**  
**下一步**: 点击登录按钮测试功能