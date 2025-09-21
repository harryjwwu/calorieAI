# 微信小程序本地测试指南

## 🛠️ 环境准备

### 1. 下载微信开发者工具

访问官方下载页面：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

根据你的操作系统下载对应版本：
- **macOS**: 下载 .dmg 文件
- **Windows**: 下载 .exe 文件
- **Linux**: 下载 .deb 或 .rpm 文件

### 2. 安装微信开发者工具

#### macOS 安装
```bash
# 下载后双击 .dmg 文件
# 将微信开发者工具拖拽到应用程序文件夹
```

#### Windows 安装
```bash
# 双击 .exe 文件
# 按照安装向导完成安装
```

### 3. 注册微信小程序账号

1. 访问微信公众平台：https://mp.weixin.qq.com/
2. 点击"立即注册"
3. 选择"小程序"
4. 填写账号信息并完成注册
5. 获取小程序的 AppID

## 🚀 项目配置

### 1. 配置小程序项目

打开微信开发者工具，创建新项目：

1. **项目目录**: 选择 `frontend` 文件夹
2. **AppID**: 输入你的小程序 AppID（或选择测试号）
3. **项目名称**: Cal AI 卡路里追踪
4. **开发模式**: 小程序
5. **后端服务**: 不使用云开发

### 2. 更新项目配置文件

编辑 `frontend/project.config.json`：

```json
{
  "description": "Cal AI 卡路里追踪小程序",
  "packOptions": {
    "ignore": [
      {
        "type": "file",
        "value": ".eslintrc.js"
      }
    ]
  },
  "setting": {
    "urlCheck": false,
    "es6": true,
    "enhance": true,
    "postcss": true,
    "preloadBackgroundData": false,
    "minified": true,
    "newFeature": false,
    "coverView": true,
    "nodeModules": false,
    "autoAudits": false,
    "showShadowRootInWxmlPanel": true,
    "scopeDataCheck": false,
    "uglifyFileName": false,
    "checkInvalidKey": true,
    "checkSiteMap": true,
    "uploadWithSourceMap": true,
    "compileHotReLoad": false,
    "lazyloadPlaceholderEnable": false,
    "useMultiFrameRuntime": true,
    "useApiHook": true,
    "useApiHostProcess": true,
    "babelSetting": {
      "ignore": [],
      "disablePlugins": [],
      "outputPath": ""
    },
    "enableEngineNative": false,
    "useIsolateContext": false,
    "userConfirmedBundleSwitch": false,
    "packNpmManually": false,
    "packNpmRelationList": [],
    "minifyWXSS": true,
    "disableUseStrict": false,
    "minifyWXML": true,
    "showES6CompileOption": false,
    "useCompilerPlugins": false
  },
  "compileType": "miniprogram",
  "libVersion": "2.19.4",
  "appid": "your-app-id-here",
  "projectname": "cal-ai-miniprogram",
  "debugOptions": {
    "hidedInDevtools": []
  },
  "scripts": {},
  "staticServerOptions": {
    "baseURL": "",
    "servePath": ""
  },
  "isGameTourist": false,
  "condition": {
    "search": {
      "list": []
    },
    "conversation": {
      "list": []
    },
    "game": {
      "list": []
    },
    "plugin": {
      "list": []
    },
    "gamePlugin": {
      "list": []
    },
    "miniprogram": {
      "list": []
    }
  }
}
```

### 3. 配置 API 地址

创建配置文件 `frontend/config/config.js`：

```javascript
// 开发环境配置
const config = {
  // 本地开发API地址
  API_BASE_URL: 'http://localhost:3000/api',
  
  // 如果后端部署在其他地址，修改为实际地址
  // API_BASE_URL: 'https://your-domain.com/api',
  
  // 其他配置
  APP_NAME: 'Cal AI',
  VERSION: '1.0.0',
  
  // 调试模式
  DEBUG: true,
  
  // 请求超时时间（毫秒）
  REQUEST_TIMEOUT: 10000,
  
  // 图片上传配置
  UPLOAD_CONFIG: {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp']
  }
};

module.exports = config;
```

### 4. 更新网络请求工具

更新 `frontend/utils/request.js`：

```javascript
const config = require('../config/config');

class Request {
  constructor() {
    this.baseURL = config.API_BASE_URL;
    this.timeout = config.REQUEST_TIMEOUT;
  }

  // 通用请求方法
  request(options) {
    return new Promise((resolve, reject) => {
      // 获取存储的token
      const token = wx.getStorageSync('token');
      
      // 设置请求头
      const header = {
        'Content-Type': 'application/json',
        ...options.header
      };
      
      // 添加认证头
      if (token) {
        header['Authorization'] = `Bearer ${token}`;
      }
      
      // 完整的请求URL
      const url = options.url.startsWith('http') 
        ? options.url 
        : `${this.baseURL}${options.url}`;
      
      console.log('🌐 发起请求:', {
        method: options.method || 'GET',
        url: url,
        data: options.data
      });
      
      wx.request({
        url: url,
        method: options.method || 'GET',
        data: options.data,
        header: header,
        timeout: this.timeout,
        success: (res) => {
          console.log('✅ 请求成功:', res);
          
          if (res.statusCode === 200) {
            if (res.data.success) {
              resolve(res.data.data);
            } else {
              reject(new Error(res.data.error || '请求失败'));
            }
          } else if (res.statusCode === 401) {
            // Token过期，清除本地存储并跳转登录
            wx.removeStorageSync('token');
            wx.removeStorageSync('userInfo');
            wx.showToast({
              title: '登录已过期',
              icon: 'error'
            });
            // 跳转到登录页
            wx.reLaunch({
              url: '/pages/login/login'
            });
            reject(new Error('登录已过期'));
          } else {
            reject(new Error(`请求失败: ${res.statusCode}`));
          }
        },
        fail: (error) => {
          console.error('❌ 请求失败:', error);
          
          // 网络错误处理
          let errorMessage = '网络连接失败';
          if (error.errMsg) {
            if (error.errMsg.includes('timeout')) {
              errorMessage = '请求超时，请检查网络连接';
            } else if (error.errMsg.includes('fail')) {
              errorMessage = '网络连接失败，请检查网络设置';
            }
          }
          
          wx.showToast({
            title: errorMessage,
            icon: 'error'
          });
          
          reject(new Error(errorMessage));
        }
      });
    });
  }

  // GET请求
  get(url, data) {
    return this.request({
      url,
      method: 'GET',
      data
    });
  }

  // POST请求
  post(url, data) {
    return this.request({
      url,
      method: 'POST',
      data
    });
  }

  // PUT请求
  put(url, data) {
    return this.request({
      url,
      method: 'PUT',
      data
    });
  }

  // DELETE请求
  delete(url, data) {
    return this.request({
      url,
      method: 'DELETE',
      data
    });
  }

  // 文件上传
  uploadFile(filePath, formData = {}) {
    return new Promise((resolve, reject) => {
      const token = wx.getStorageSync('token');
      
      wx.uploadFile({
        url: `${this.baseURL}/upload/image`,
        filePath: filePath,
        name: 'image',
        formData: formData,
        header: {
          'Authorization': token ? `Bearer ${token}` : ''
        },
        success: (res) => {
          try {
            const data = JSON.parse(res.data);
            if (data.success) {
              resolve(data.data);
            } else {
              reject(new Error(data.error));
            }
          } catch (error) {
            reject(new Error('响应解析失败'));
          }
        },
        fail: reject
      });
    });
  }
}

// 创建单例
const request = new Request();

module.exports = request;
```

## 🔧 开发调试

### 1. 启动后端服务

在开始前端测试之前，确保后端服务正在运行：

```bash
cd backend
npm run dev
```

后端服务应该在 `http://localhost:3000` 运行。

### 2. 配置开发者工具

在微信开发者工具中：

1. **打开调试模式**:
   - 点击右上角"详情"
   - 勾选"不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"
   - 勾选"开启调试模式"

2. **网络配置**:
   - 确保可以访问 localhost
   - 如果有网络问题，可以使用本机IP地址

### 3. 测试页面功能

#### 测试首页
```javascript
// 在 pages/home/home.js 中添加测试代码
Page({
  data: {
    userInfo: null,
    dailyStats: null,
    loading: true
  },

  onLoad() {
    console.log('首页加载');
    this.loadData();
  },

  async loadData() {
    try {
      // 测试API连接
      const response = await request.get('/test');
      console.log('API测试成功:', response);
      
      this.setData({
        loading: false
      });
    } catch (error) {
      console.error('API测试失败:', error);
      wx.showToast({
        title: '连接失败',
        icon: 'error'
      });
    }
  }
});
```

#### 测试网络请求
```javascript
// 在控制台中测试
const request = require('../../utils/request');

// 测试GET请求
request.get('/food/search', { query: '苹果' })
  .then(data => console.log('搜索结果:', data))
  .catch(error => console.error('搜索失败:', error));
```

### 4. 调试工具使用

#### 控制台调试
- 在微信开发者工具中打开"调试器"
- 查看 Console 面板的日志输出
- 使用 `console.log()` 输出调试信息

#### 网络面板
- 查看 Network 面板监控网络请求
- 检查请求和响应数据
- 确认API调用是否成功

#### 存储面板
- 查看 Storage 面板检查本地存储
- 验证 token 和用户信息是否正确存储

## 🧪 测试场景

### 1. 基础功能测试

```javascript
// 测试用户登录
async function testLogin() {
  try {
    const result = await request.post('/auth/wx-login', {
      code: 'test_code',
      userInfo: {
        nickName: '测试用户',
        avatarUrl: 'https://example.com/avatar.jpg'
      }
    });
    console.log('登录成功:', result);
  } catch (error) {
    console.error('登录失败:', error);
  }
}

// 测试食物搜索
async function testFoodSearch() {
  try {
    const foods = await request.get('/food/search', { 
      query: '苹果', 
      page: 1, 
      limit: 10 
    });
    console.log('搜索结果:', foods);
  } catch (error) {
    console.error('搜索失败:', error);
  }
}

// 测试添加食物记录
async function testAddFoodEntry() {
  try {
    const entry = await request.post('/food/entries', {
      foodId: 1,
      servingSize: 1.5,
      mealType: 'breakfast',
      consumedAt: new Date().toISOString()
    });
    console.log('添加成功:', entry);
  } catch (error) {
    console.error('添加失败:', error);
  }
}
```

### 2. 页面跳转测试

```javascript
// 测试页面导航
wx.navigateTo({
  url: '/pages/add-food/add-food'
});

// 测试Tab切换
wx.switchTab({
  url: '/pages/home/home'
});
```

### 3. 本地存储测试

```javascript
// 测试存储功能
wx.setStorageSync('test_key', 'test_value');
const value = wx.getStorageSync('test_key');
console.log('存储测试:', value);
```

## 🚨 常见问题解决

### 1. 网络请求失败

**问题**: 请求localhost失败
**解决方案**:
```javascript
// 方案1: 使用本机IP地址
const config = {
  API_BASE_URL: 'http://192.168.1.100:3000/api' // 替换为你的IP
};

// 方案2: 在开发者工具中关闭域名校验
// 详情 -> 本地设置 -> 不校验合法域名
```

### 2. 跨域问题

**问题**: CORS错误
**解决方案**: 在后端添加CORS中间件
```javascript
// backend/server.js
const cors = require('cors');
app.use(cors({
  origin: '*', // 开发环境允许所有来源
  credentials: true
}));
```

### 3. 页面白屏

**问题**: 页面加载白屏
**解决方案**:
1. 检查页面路径是否正确
2. 检查 app.json 中的页面配置
3. 查看控制台错误信息

### 4. 真机调试

**步骤**:
1. 在微信开发者工具中点击"预览"
2. 用微信扫描二维码
3. 在手机上测试真实功能

## 📱 发布测试

### 1. 上传代码

```bash
# 在微信开发者工具中
1. 点击右上角"上传"
2. 填写版本号和项目备注
3. 上传到微信后台
```

### 2. 设置体验版

```bash
# 在微信公众平台
1. 登录 mp.weixin.qq.com
2. 进入"版本管理"
3. 将开发版设为体验版
```

### 3. 添加体验者

```bash
# 在微信公众平台
1. 进入"成员管理"
2. 添加体验者微信号
3. 体验者可以扫码体验
```

## 🔍 性能监控

### 1. 性能面板

在微信开发者工具中使用性能面板：
- 监控页面加载时间
- 检查内存使用情况
- 分析渲染性能

### 2. 体验评分

使用微信开发者工具的体验评分功能：
- 检查启动性能
- 分析运行性能
- 优化建议

## 📚 参考资源

- [微信小程序官方文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)
- [微信开发者工具使用指南](https://developers.weixin.qq.com/miniprogram/dev/devtools/devtools.html)
- [小程序调试指南](https://developers.weixin.qq.com/miniprogram/dev/framework/usability/debug.html)