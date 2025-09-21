# Cal AI 微信小程序前端

基于微信小程序开发的卡路里追踪应用前端。

## 项目结构

```
frontend/
├── pages/                    # 页面文件
│   ├── home/                # 首页
│   ├── add-food/            # 添加食物页面
│   ├── photo-recognition/   # 拍照识别页面
│   ├── food-search/         # 食物搜索页面
│   ├── progress/            # 进度统计页面
│   ├── water-tracking/      # 水分追踪页面
│   └── settings/            # 设置页面
├── services/                # 服务层
│   ├── AuthService.js       # 认证服务
│   ├── DataService.js       # 数据服务
│   └── AIRecommendationService.js # AI建议服务
├── models/                  # 数据模型
│   ├── User.js             # 用户模型
│   ├── FoodEntry.js        # 食物记录模型
│   ├── ExerciseEntry.js    # 运动记录模型
│   └── WaterEntry.js       # 饮水记录模型
├── utils/                   # 工具函数
│   ├── request.js          # 网络请求工具
│   ├── storage.js          # 本地存储工具
│   └── util.js             # 通用工具函数
├── app.js                   # 小程序入口文件
├── app.json                 # 小程序配置文件
├── app.wxss                 # 全局样式文件
├── project.config.json      # 项目配置文件
└── sitemap.json            # 站点地图配置
```

## 功能特性

- 🏠 **首页仪表板** - 显示每日卡路里摄入和消耗统计
- 🍽️ **食物记录** - 添加和管理食物摄入记录
- 📸 **拍照识别** - 使用AI识别食物并自动记录营养信息
- 🔍 **食物搜索** - 搜索食物数据库获取营养信息
- 🏃 **运动追踪** - 记录运动类型和消耗的卡路里
- 💧 **水分追踪** - 记录每日饮水量
- 📊 **进度统计** - 查看每日、周、月的健康数据统计
- ⚙️ **个人设置** - 管理个人信息和健康目标

## 开发环境

### 环境要求

- 微信开发者工具 1.06.0+
- Node.js 16.0+（用于后端API）

### 开发步骤

1. **下载微信开发者工具**
   - 访问 [微信开发者工具官网](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
   - 下载并安装最新版本

2. **导入项目**
   - 打开微信开发者工具
   - 选择"导入项目"
   - 选择 `frontend` 目录作为项目根目录
   - 填入小程序 AppID

3. **配置后端API地址**
   - 修改 `utils/request.js` 中的 API 基础地址
   - 确保后端服务已启动

4. **开始开发**
   - 在微信开发者工具中预览和调试
   - 使用真机调试测试功能

## 配置说明

### 小程序配置 (app.json)

```json
{
  "pages": [
    "pages/home/home",
    "pages/add-food/add-food",
    "pages/photo-recognition/photo-recognition",
    "pages/food-search/food-search",
    "pages/progress/progress",
    "pages/water-tracking/water-tracking",
    "pages/settings/settings"
  ],
  "window": {
    "backgroundTextStyle": "light",
    "navigationBarBackgroundColor": "#4CAF50",
    "navigationBarTitleText": "Cal AI",
    "navigationBarTextStyle": "white"
  },
  "tabBar": {
    "color": "#7A7E83",
    "selectedColor": "#4CAF50",
    "backgroundColor": "#ffffff",
    "list": [
      {
        "pagePath": "pages/home/home",
        "iconPath": "images/home.png",
        "selectedIconPath": "images/home-active.png",
        "text": "首页"
      },
      {
        "pagePath": "pages/add-food/add-food",
        "iconPath": "images/add.png",
        "selectedIconPath": "images/add-active.png",
        "text": "记录"
      },
      {
        "pagePath": "pages/progress/progress",
        "iconPath": "images/chart.png",
        "selectedIconPath": "images/chart-active.png",
        "text": "统计"
      },
      {
        "pagePath": "pages/settings/settings",
        "iconPath": "images/settings.png",
        "selectedIconPath": "images/settings-active.png",
        "text": "设置"
      }
    ]
  }
}
```

### 网络请求配置

在 `utils/request.js` 中配置API基础地址：

```javascript
const API_BASE_URL = 'https://your-api-domain.com/api';
```

## 页面说明

### 首页 (pages/home/)
- 显示每日卡路里摄入和消耗
- 显示营养成分分布图表
- 快速添加食物和运动入口

### 添加食物 (pages/add-food/)
- 手动添加食物记录
- 选择食物分量和数量
- 查看营养信息

### 拍照识别 (pages/photo-recognition/)
- 拍照或选择图片
- AI识别食物类型
- 自动填充营养信息

### 食物搜索 (pages/food-search/)
- 搜索食物数据库
- 查看详细营养信息
- 添加到食物记录

### 进度统计 (pages/progress/)
- 每日、周、月统计图表
- 体重变化趋势
- 营养摄入分析

### 水分追踪 (pages/water-tracking/)
- 记录饮水量
- 设置饮水目标
- 饮水提醒

### 设置 (pages/settings/)
- 个人信息管理
- 健康目标设置
- 应用偏好设置

## API 接口

### 认证相关
- `POST /auth/wx-login` - 微信登录
- `GET /auth/verify` - 验证token

### 食物相关
- `GET /food/search` - 搜索食物
- `POST /food/entries` - 添加食物记录
- `GET /food/entries` - 获取食物记录

### AI识别
- `POST /ai/recognize-food` - 食物图片识别

### 统计数据
- `GET /stats/daily` - 每日统计
- `GET /stats/weekly` - 周统计
- `GET /stats/monthly` - 月统计

## 开发规范

### 代码规范
- 使用ES6+语法
- 遵循微信小程序开发规范
- 添加适当的注释

### 文件命名
- 页面文件使用kebab-case命名
- JavaScript文件使用PascalCase命名
- 样式文件与对应页面同名

### 组件开发
- 优先使用微信小程序原生组件
- 自定义组件放在components目录
- 组件间通信使用事件机制

## 部署发布

### 开发版本
1. 在微信开发者工具中点击"上传"
2. 填写版本号和项目备注
3. 上传到微信后台

### 体验版本
1. 登录微信公众平台
2. 进入开发管理页面
3. 选择开发版本设为体验版

### 正式版本
1. 提交审核
2. 等待微信审核通过
3. 发布上线

## 常见问题

### 网络请求失败
- 检查后端API服务是否启动
- 确认API地址配置正确
- 检查网络连接状态

### 拍照功能异常
- 确认已授权相机权限
- 检查设备相机功能
- 重启小程序重试

### 数据同步问题
- 检查用户登录状态
- 确认网络连接正常
- 清除本地缓存重试

## 更新日志

- v1.0.0: 基础功能实现
- v1.1.0: 添加AI识别功能
- v1.2.0: 优化用户体验
- v1.3.0: 添加统计图表

## 许可证

MIT License