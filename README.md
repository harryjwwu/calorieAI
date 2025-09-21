# Cal AI 卡路里追踪应用

基于AI的智能卡路里追踪应用，包含微信小程序前端和Node.js后端服务。

## 项目特性

- 🤖 **AI食物识别** - 使用Gemini API进行食物拍照识别
- 📊 **智能营养分析** - 详细的营养成分追踪和分析
- 🎯 **个性化目标** - 根据用户信息设定个性化健康目标
- 💧 **水分追踪** - 完整的每日饮水量监控
- 🏃 **运动记录** - 运动类型和卡路里消耗追踪
- 📱 **微信生态** - 完美集成微信小程序功能
- 🇨🇳 **中文本地化** - 完全中文界面，使用克为卡路里单位

## 技术架构

### 前端技术栈
- **框架**: 微信小程序原生开发
- **UI组件**: WeUI + 自定义组件
- **状态管理**: 小程序全局状态管理
- **样式**: WXSS + Cal AI设计风格

### 后端技术栈
- **运行环境**: Node.js 16+
- **Web框架**: Express.js
- **数据库**: MySQL 8.0+
- **认证**: JWT
- **文件存储**: 腾讯云COS
- **AI服务**: Google Gemini API
- **参数验证**: Joi
- **文件上传**: Multer

### 核心模块
- **用户认证** (`services/AuthService.js`)
- **数据管理** (`services/DataService.js`)
- **网络请求** (`utils/request.js`)
- **本地存储** (`utils/storage.js`)
- **数据模型** (`models/`)

## 项目结构

```
├── frontend/              # 微信小程序前端
│   ├── pages/            # 页面目录
│   │   ├── home/         # 首页
│   │   ├── add-food/     # 添加食物页面
│   │   ├── photo-recognition/ # 拍照识别页面
│   │   ├── food-search/  # 食物搜索页面
│   │   ├── progress/     # 进度页面
│   │   ├── water-tracking/ # 水分追踪页面
│   │   └── settings/     # 设置页面
│   ├── services/         # 服务层目录
│   │   ├── AuthService.js # 用户认证服务
│   │   ├── DataService.js # 数据管理服务
│   │   └── AIRecommendationService.js # AI建议服务
│   ├── models/           # 数据模型目录
│   │   ├── User.js       # 用户模型
│   │   ├── FoodEntry.js  # 食物记录模型
│   │   ├── ExerciseEntry.js # 运动记录模型
│   │   └── WaterEntry.js # 饮水记录模型
│   ├── utils/            # 工具类目录
│   │   ├── util.js       # 通用工具函数
│   │   ├── storage.js    # 本地存储工具
│   │   └── request.js    # 网络请求工具
│   ├── app.js            # 小程序入口文件
│   ├── app.json          # 小程序配置文件
│   ├── app.wxss          # 全局样式文件
│   ├── project.config.json # 项目配置文件
│   └── sitemap.json      # 站点地图配置
├── backend/              # Node.js后端服务
│   ├── routes/           # 路由目录
│   │   ├── auth.js       # 认证路由
│   │   ├── users.js      # 用户管理路由
│   │   ├── food.js       # 食物管理路由
│   │   ├── exercise.js   # 运动管理路由
│   │   ├── water.js      # 水分追踪路由
│   │   ├── stats.js      # 统计分析路由
│   │   ├── ai.js         # AI服务路由
│   │   └── upload.js     # 文件上传路由
│   ├── middleware/       # 中间件目录
│   │   ├── auth.js       # 认证中间件
│   │   ├── validation.js # 数据验证中间件
│   │   └── upload.js     # 文件上传中间件
│   ├── config/           # 配置目录
│   │   ├── database.js   # 数据库配置
│   │   └── cos.js        # 腾讯云COS配置
│   ├── database/         # 数据库相关
│   │   ├── schema.sql    # 数据库结构
│   │   └── seed.sql      # 初始数据
│   ├── docs/             # 文档目录
│   │   └── COS_UPLOAD_GUIDE.md # COS上传使用指南
│   ├── server.js         # 服务器入口文件
│   ├── package.json      # 后端依赖配置
│   └── .env.example      # 环境变量示例
├── images/               # 图片资源目录
├── UI/                   # UI设计文件
├── .kiro/                # Kiro IDE配置
├── .gitignore           # Git忽略文件配置
└── README.md            # 项目说明文档
```

## 开发环境搭建

### 前置要求
- Node.js 16.0+
- MySQL 8.0+
- 微信开发者工具
- 微信小程序开发账号
- 腾讯云COS账号
- Google Gemini API密钥

### 后端服务搭建

1. **安装依赖**
   ```bash
   cd backend
   npm install
   ```

2. **配置环境变量**
   ```bash
   cp .env.example .env
   # 编辑 .env 文件，配置数据库、微信、Gemini API、腾讯云COS等信息
   ```

3. **初始化数据库**
   ```bash
   npm run init-db
   ```

4. **启动后端服务**
   ```bash
   # 开发环境
   npm run dev
   
   # 生产环境
   npm start
   ```

### 前端小程序搭建

1. **配置项目**
   - 在微信开发者工具中导入 `frontend` 目录
   - 修改 `frontend/project.config.json` 中的 `appid`
   - 在 `frontend/utils/request.js` 中配置后端API地址

2. **启动开发**
   - 在微信开发者工具中编译运行
   - 在模拟器或真机上预览

## 配置说明

### 后端配置
在 `backend/.env` 中配置：

```env
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=cal_ai_db

# 微信小程序配置
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret

# Gemini API配置
GEMINI_API_KEY=your_gemini_api_key_here

# 腾讯云COS配置
TENCENT_SECRET_ID=your_tencent_secret_id
TENCENT_SECRET_KEY=your_tencent_secret_key
TENCENT_COS_BUCKET=your-cos-bucket-name
TENCENT_COS_REGION=ap-guangzhou
```

### 前端配置
在 `frontend/utils/request.js` 中配置：

```javascript
const API_CONFIG = {
  BASE_URL: 'https://your-backend-domain.com/api'
}
```

在 `frontend/project.config.json` 中设置：

```json
{
  "appid": "your-wechat-miniprogram-appid",
  "projectname": "cal-ai-frontend"
}
```

## 功能模块

### 1. 用户认证
- 微信登录授权
- 用户信息管理
- 登录状态维护

### 2. 食物识别
- 拍照识别食物
- 条形码扫描
- 手动搜索添加

### 3. 数据追踪
- 食物摄入记录
- 运动消耗记录
- 水分摄入记录

### 4. 统计分析
- 每日营养统计
- 进度可视化
- 历史数据查看

### 5. 个性化设置
- 每日目标设定
- 个人信息管理
- 应用偏好设置

## 开发规范

### 代码规范
- 使用ES6+语法
- 遵循微信小程序开发规范
- 保持代码注释完整

### 样式规范
- 使用rpx响应式单位
- 遵循Cal AI设计风格
- 保持组件样式一致性

### 数据规范
- 卡路里单位统一使用克(g)
- 日期格式统一使用ISO标准
- 数据验证和错误处理

## 部署发布

### 测试环境
1. 在微信开发者工具中测试
2. 真机调试验证功能
3. 性能和兼容性测试

### 生产发布
1. 代码审查和优化
2. 提交微信小程序审核
3. 发布上线

## 许可证

本项目仅供学习和开发参考使用。

## 部署说明

### 后端服务部署

#### 1. 环境准备
```bash
# 安装Node.js 16+
# 安装MySQL 8.0+
# 准备腾讯云COS存储桶
# 获取Google Gemini API密钥
```

#### 2. 后端部署
```bash
cd backend
npm install
cp .env.example .env
# 编辑.env文件配置所有环境变量
npm run init-db
npm start
```

#### 3. 生产环境部署（推荐使用PM2）
```bash
npm install -g pm2
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

### 前端小程序部署

#### 1. 配置后端API地址
- 在 `utils/request.js` 中配置 `BASE_URL` 为您的后端服务地址
- 确保后端服务已正常运行

#### 2. 微信开发者工具配置
- 打开微信开发者工具
- 导入项目目录
- 填入您的微信小程序AppID
- 配置服务器域名（微信公众平台 -> 开发 -> 开发设置）

#### 3. 服务器域名配置
在微信公众平台配置以下域名：
- **request合法域名**: `https://your-backend-domain.com`
- **uploadFile合法域名**: `https://your-backend-domain.com`
- **downloadFile合法域名**: `https://your-cos-bucket.cos.region.myqcloud.com`

#### 4. 编译和发布
```bash
# 在微信开发者工具中
1. 点击"编译"测试功能
2. 使用"真机调试"测试完整流程
3. 点击"上传"提交代码
4. 在微信公众平台提交审核
```

### Docker部署（可选）

#### 1. 构建镜像
```bash
cd backend
docker build -t cal-ai-backend .
```

#### 2. 运行容器
```bash
docker run -d \
  --name cal-ai-backend \
  -p 3000:3000 \
  --env-file .env \
  cal-ai-backend
```

### 云服务器推荐配置

#### 服务器规格
- **CPU**: 2核心以上
- **内存**: 4GB以上
- **存储**: 40GB以上SSD
- **带宽**: 5Mbps以上

#### 推荐云服务商
- 腾讯云CVM + MySQL + COS
- 阿里云ECS + RDS + OSS
- 华为云ECS + RDS + OBS

### 环境变量配置

后端服务需要配置以下环境变量：

```env
# 数据库配置
DB_HOST=your-mysql-host
DB_USER=your-mysql-user
DB_PASSWORD=your-mysql-password
DB_NAME=cal_ai_db

# 微信小程序配置
WECHAT_APP_ID=your-wechat-app-id
WECHAT_APP_SECRET=your-wechat-app-secret

# AI服务配置
GEMINI_API_KEY=your-gemini-api-key

# 腾讯云COS配置
TENCENT_SECRET_ID=your-secret-id
TENCENT_SECRET_KEY=your-secret-key
TENCENT_COS_BUCKET=your-bucket-name
TENCENT_COS_REGION=ap-guangzhou

# JWT密钥
JWT_SECRET=your-jwt-secret-key
```

### 监控和维护

#### 1. 日志监控
```bash
# PM2日志查看
pm2 logs cal-ai-backend

# 实时监控
pm2 monit
```

#### 2. 数据库备份
```bash
# 每日自动备份
mysqldump -u username -p cal_ai_db > backup_$(date +%Y%m%d).sql
```

#### 3. 性能监控
- 使用PM2监控CPU和内存使用
- 配置云服务商的监控告警
- 定期检查API响应时间

### 故障排除

#### 常见问题
1. **后端API连接失败**: 检查服务器防火墙和安全组设置
2. **图片上传失败**: 验证腾讯云COS配置和权限
3. **AI识别不工作**: 检查Gemini API密钥和网络连接
4. **微信登录失败**: 确认AppID和AppSecret配置正确

#### 调试方法
```bash
# 查看后端日志
tail -f logs/combined.log

# 检查数据库连接
mysql -h host -u user -p -e "SELECT 1"

# 测试API接口
curl -X GET http://your-domain/health
```

## 功能特色

✅ **完整功能实现**
- 🤖 AI食物识别（Gemini API集成）
- 📊 智能营养分析和建议
- 🏃‍♂️ 运动追踪和卡路里计算
- 💧 饮水记录和目标管理
- 📈 进度统计和趋势分析
- ⚙️ 个人资料和目标设置

✅ **Cal AI设计风格**
- 🎨 完全复制Cal AI的UI/UX设计
- 🌈 一致的颜色方案和视觉元素
- 📱 响应式设计适配各种屏幕
- ✨ 流畅的交互动画和反馈

✅ **中文本地化**
- 🇨🇳 完整的简体中文界面
- 📏 使用克(g)作为卡路里单位
- 🥢 符合中国用户使用习惯
- 🍜 本地化的食物数据库

✅ **微信小程序特性**
- 🔐 微信登录和用户授权
- 📷 相机拍照和相册选择
- 📱 条形码扫描功能
- 💾 本地数据存储和同步

## 联系方式

如有问题或建议，请联系开发团队。