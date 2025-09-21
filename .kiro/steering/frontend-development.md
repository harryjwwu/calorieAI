---
inclusion: fileMatch
fileMatchPattern: 'frontend/**/*.js'
---

# 微信小程序前端开发规范

## 微信小程序开发规范

### 项目结构
```
frontend/
├── pages/              # 页面文件
│   ├── home/          # 首页
│   ├── add-food/      # 添加食物
│   ├── photo-recognition/ # 拍照识别
│   └── ...
├── components/        # 自定义组件
├── services/          # 服务层
├── models/            # 数据模型
├── utils/             # 工具函数
├── images/            # 图片资源
├── app.js             # 小程序入口
├── app.json           # 小程序配置
└── app.wxss           # 全局样式
```

### 页面开发规范

#### 页面文件结构
每个页面包含四个文件：
- `.js` - 页面逻辑
- `.wxml` - 页面结构
- `.wxss` - 页面样式
- `.json` - 页面配置

#### 页面 JS 文件规范
```javascript
// pages/home/home.js
const AuthService = require('../../services/AuthService');
const DataService = require('../../services/DataService');

Page({
  data: {
    // 页面数据
    userInfo: null,
    dailyStats: null,
    loading: true,
    error: null
  },

  // 生命周期函数
  onLoad(options) {
    console.log('页面加载', options);
    this.initPage();
  },

  onShow() {
    console.log('页面显示');
    this.refreshData();
  },

  onReady() {
    console.log('页面初次渲染完成');
  },

  onHide() {
    console.log('页面隐藏');
  },

  onUnload() {
    console.log('页面卸载');
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.refreshData().finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 上拉加载更多
  onReachBottom() {
    this.loadMoreData();
  },

  // 页面初始化
  async initPage() {
    try {
      this.setData({ loading: true });
      
      const userInfo = await AuthService.getUserInfo();
      const dailyStats = await DataService.getDailyStats();
      
      this.setData({
        userInfo,
        dailyStats,
        loading: false
      });
    } catch (error) {
      console.error('页面初始化失败:', error);
      this.setData({
        error: error.message,
        loading: false
      });
    }
  },

  // 刷新数据
  async refreshData() {
    try {
      const dailyStats = await DataService.getDailyStats();
      this.setData({ dailyStats });
    } catch (error) {
      console.error('刷新数据失败:', error);
      wx.showToast({
        title: '刷新失败',
        icon: 'error'
      });
    }
  },

  // 事件处理函数
  handleAddFood() {
    wx.navigateTo({
      url: '/pages/add-food/add-food'
    });
  },

  handlePhotoRecognition() {
    wx.navigateTo({
      url: '/pages/photo-recognition/photo-recognition'
    });
  },

  // 私有方法使用下划线前缀
  _formatCalories(calories) {
    return Math.round(calories);
  },

  _showError(message) {
    wx.showToast({
      title: message,
      icon: 'error',
      duration: 2000
    });
  }
});
```

#### WXML 模板规范
```xml
<!-- pages/home/home.wxml -->
<view class="container">
  <!-- 加载状态 -->
  <view wx:if="{{loading}}" class="loading">
    <text>加载中...</text>
  </view>

  <!-- 错误状态 -->
  <view wx:elif="{{error}}" class="error">
    <text>{{error}}</text>
    <button bindtap="initPage">重试</button>
  </view>

  <!-- 正常内容 -->
  <view wx:else class="content">
    <!-- 用户信息 -->
    <view class="user-info">
      <image class="avatar" src="{{userInfo.avatarUrl}}" mode="aspectFill"></image>
      <text class="nickname">{{userInfo.nickName}}</text>
    </view>

    <!-- 每日统计 -->
    <view class="daily-stats">
      <view class="stat-item">
        <text class="stat-label">已摄入</text>
        <text class="stat-value">{{dailyStats.caloriesConsumed}}</text>
        <text class="stat-unit">kcal</text>
      </view>
      
      <view class="stat-item">
        <text class="stat-label">已消耗</text>
        <text class="stat-value">{{dailyStats.caloriesBurned}}</text>
        <text class="stat-unit">kcal</text>
      </view>
    </view>

    <!-- 操作按钮 -->
    <view class="action-buttons">
      <button class="action-btn" bindtap="handleAddFood">
        <image src="/images/add-icon.png"></image>
        <text>添加食物</text>
      </button>
      
      <button class="action-btn" bindtap="handlePhotoRecognition">
        <image src="/images/camera-icon.png"></image>
        <text>拍照识别</text>
      </button>
    </view>
  </view>
</view>
```

#### WXSS 样式规范
```css
/* pages/home/home.wxss */
.container {
  padding: 20rpx;
  min-height: 100vh;
  background-color: #f5f5f5;
}

.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200rpx;
}

.error {
  text-align: center;
  padding: 40rpx;
}

.error text {
  color: #ff4444;
  margin-bottom: 20rpx;
}

.user-info {
  display: flex;
  align-items: center;
  padding: 30rpx;
  background-color: white;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
}

.avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
  margin-right: 20rpx;
}

.nickname {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.daily-stats {
  display: flex;
  background-color: white;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
}

.stat-item {
  flex: 1;
  text-align: center;
  padding: 40rpx 20rpx;
}

.stat-label {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.stat-value {
  display: block;
  font-size: 48rpx;
  font-weight: bold;
  color: #4CAF50;
  margin-bottom: 5rpx;
}

.stat-unit {
  font-size: 20rpx;
  color: #999;
}

.action-buttons {
  display: flex;
  gap: 20rpx;
}

.action-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40rpx 20rpx;
  background-color: white;
  border-radius: 20rpx;
  border: none;
}

.action-btn image {
  width: 60rpx;
  height: 60rpx;
  margin-bottom: 10rpx;
}

.action-btn text {
  font-size: 28rpx;
  color: #333;
}

.action-btn:active {
  background-color: #f0f0f0;
}
```

### 组件开发规范

#### 自定义组件结构
```javascript
// components/food-card/food-card.js
Component({
  properties: {
    food: {
      type: Object,
      value: {}
    },
    showActions: {
      type: Boolean,
      value: true
    }
  },

  data: {
    // 组件内部数据
  },

  methods: {
    handleEdit() {
      this.triggerEvent('edit', { food: this.data.food });
    },

    handleDelete() {
      wx.showModal({
        title: '确认删除',
        content: '确定要删除这条食物记录吗？',
        success: (res) => {
          if (res.confirm) {
            this.triggerEvent('delete', { food: this.data.food });
          }
        }
      });
    }
  }
});
```

### 服务层开发规范

#### 网络请求服务
```javascript
// services/ApiService.js
const config = require('../config/config');

class ApiService {
  constructor() {
    this.baseURL = config.API_BASE_URL;
    this.token = wx.getStorageSync('token');
  }

  // 通用请求方法
  request(options) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: `${this.baseURL}${options.url}`,
        method: options.method || 'GET',
        data: options.data,
        header: {
          'Content-Type': 'application/json',
          'Authorization': this.token ? `Bearer ${this.token}` : '',
          ...options.header
        },
        success: (res) => {
          if (res.statusCode === 200) {
            if (res.data.success) {
              resolve(res.data.data);
            } else {
              reject(new Error(res.data.error || '请求失败'));
            }
          } else if (res.statusCode === 401) {
            // Token过期，跳转到登录页
            this.handleUnauthorized();
            reject(new Error('登录已过期'));
          } else {
            reject(new Error(`请求失败: ${res.statusCode}`));
          }
        },
        fail: (error) => {
          console.error('网络请求失败:', error);
          reject(new Error('网络连接失败'));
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
      wx.uploadFile({
        url: `${this.baseURL}/upload/image`,
        filePath,
        name: 'image',
        formData,
        header: {
          'Authorization': this.token ? `Bearer ${this.token}` : ''
        },
        success: (res) => {
          const data = JSON.parse(res.data);
          if (data.success) {
            resolve(data.data);
          } else {
            reject(new Error(data.error));
          }
        },
        fail: reject
      });
    });
  }

  // 处理未授权
  handleUnauthorized() {
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
    wx.reLaunch({
      url: '/pages/login/login'
    });
  }

  // 更新token
  setToken(token) {
    this.token = token;
    wx.setStorageSync('token', token);
  }
}

module.exports = new ApiService();
```

#### 数据服务
```javascript
// services/DataService.js
const ApiService = require('./ApiService');

class DataService {
  // 获取每日统计
  async getDailyStats(date) {
    const dateStr = date || this.formatDate(new Date());
    return await ApiService.get('/stats/daily', { date: dateStr });
  }

  // 获取食物记录
  async getFoodEntries(date) {
    const dateStr = date || this.formatDate(new Date());
    return await ApiService.get('/food/entries', { date: dateStr });
  }

  // 添加食物记录
  async addFoodEntry(foodData) {
    return await ApiService.post('/food/entries', foodData);
  }

  // 搜索食物
  async searchFood(query, page = 1, limit = 20) {
    return await ApiService.get('/food/search', { query, page, limit });
  }

  // AI识别食物
  async recognizeFood(imagePath) {
    return await ApiService.uploadFile(imagePath);
  }

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // 计算营养成分
  calculateNutrition(food, servingSize) {
    return {
      calories: Math.round(food.calories * servingSize),
      protein: Math.round(food.protein * servingSize * 10) / 10,
      carbs: Math.round(food.carbohydrates * servingSize * 10) / 10,
      fat: Math.round(food.fat * servingSize * 10) / 10
    };
  }
}

module.exports = new DataService();
```

### 工具函数规范

#### 通用工具函数
```javascript
// utils/util.js
const formatTime = date => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();

  return `${[year, month, day].map(formatNumber).join('/')} ${[hour, minute, second].map(formatNumber).join(':')}`;
};

const formatNumber = n => {
  n = n.toString();
  return n[1] ? n : `0${n}`;
};

// 防抖函数
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// 节流函数
const throttle = (func, limit) => {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// 深拷贝
const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime());
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (typeof obj === 'object') {
    const clonedObj = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
};

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

module.exports = {
  formatTime,
  formatNumber,
  debounce,
  throttle,
  deepClone,
  formatFileSize
};
```

### 错误处理规范

#### 统一错误处理
```javascript
// utils/errorHandler.js
class ErrorHandler {
  static handle(error, context = '') {
    console.error(`[${context}] 错误:`, error);

    let message = '操作失败，请重试';
    
    if (error.message) {
      message = error.message;
    } else if (typeof error === 'string') {
      message = error;
    }

    // 显示错误提示
    wx.showToast({
      title: message,
      icon: 'error',
      duration: 2000
    });

    // 记录错误日志
    this.logError(error, context);
  }

  static logError(error, context) {
    // 可以发送到服务器进行错误统计
    const errorLog = {
      message: error.message || error,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString(),
      userAgent: wx.getSystemInfoSync()
    };

    console.log('错误日志:', errorLog);
    // TODO: 发送到服务器
  }

  static showLoading(title = '加载中...') {
    wx.showLoading({
      title,
      mask: true
    });
  }

  static hideLoading() {
    wx.hideLoading();
  }

  static showSuccess(title = '操作成功') {
    wx.showToast({
      title,
      icon: 'success',
      duration: 1500
    });
  }
}

module.exports = ErrorHandler;
```

### 性能优化规范

#### 数据缓存策略
```javascript
// utils/cache.js
class CacheManager {
  constructor() {
    this.cache = new Map();
    this.expireTime = 5 * 60 * 1000; // 5分钟过期
  }

  set(key, value, expire = this.expireTime) {
    this.cache.set(key, {
      value,
      expire: Date.now() + expire
    });
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() > item.expire) {
      this.cache.delete(key);
      return null;
    }

    return item.value;
  }

  clear() {
    this.cache.clear();
  }

  // 清理过期缓存
  cleanup() {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now > item.expire) {
        this.cache.delete(key);
      }
    }
  }
}

module.exports = new CacheManager();
```

### 小程序特定功能

#### 微信API封装
```javascript
// utils/wxApi.js
class WxApi {
  // 选择图片
  static chooseImage(options = {}) {
    return new Promise((resolve, reject) => {
      wx.chooseImage({
        count: options.count || 1,
        sizeType: options.sizeType || ['original', 'compressed'],
        sourceType: options.sourceType || ['album', 'camera'],
        success: resolve,
        fail: reject
      });
    });
  }

  // 扫码
  static scanCode(options = {}) {
    return new Promise((resolve, reject) => {
      wx.scanCode({
        onlyFromCamera: options.onlyFromCamera || false,
        scanType: options.scanType || ['barCode', 'qrCode'],
        success: resolve,
        fail: reject
      });
    });
  }

  // 获取位置
  static getLocation(options = {}) {
    return new Promise((resolve, reject) => {
      wx.getLocation({
        type: options.type || 'wgs84',
        success: resolve,
        fail: reject
      });
    });
  }

  // 设置导航栏标题
  static setNavigationBarTitle(title) {
    wx.setNavigationBarTitle({ title });
  }

  // 显示分享菜单
  static showShareMenu() {
    wx.showShareMenu({
      withShareTicket: true
    });
  }
}

module.exports = WxApi;
```