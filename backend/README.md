# Cal AI 后端服务

基于Node.js + Express + MySQL的Cal AI微信小程序后端API服务。

## 功能特性

- 🔐 **用户认证** - 微信小程序登录、JWT token管理
- 🍽️ **食物管理** - 食物搜索、条形码识别、营养数据库
- 🤖 **AI识别** - 集成Gemini API进行食物图片识别
- 🏃 **运动追踪** - 运动记录、卡路里消耗计算
- 💧 **水分追踪** - 饮水记录、目标管理
- 📊 **数据统计** - 每日/周/月统计分析
- 🎯 **AI建议** - 个性化健康建议生成
- 📁 **文件上传** - 腾讯云COS图片存储

## 技术栈

- **运行环境**: Node.js 16+
- **Web框架**: Express.js
- **数据库**: MySQL 8.0+
- **认证**: JWT
- **文件存储**: 腾讯云COS
- **AI服务**: Google Gemini API
- **参数验证**: Joi
- **文件上传**: Multer

## 快速开始

### 1. 环境要求

- Node.js 16.0+
- MySQL 8.0+
- 腾讯云COS账号
- Google Gemini API密钥

### 2. 安装依赖

```bash
cd backend
npm install
```

### 3. 环境配置

复制环境变量模板：
```bash
cp .env.example .env
```

编辑 `.env` 文件，配置以下参数：

```env
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=cal_ai_db

# JWT密钥
JWT_SECRET=your_jwt_secret_key_here

# 服务器配置
PORT=3000
NODE_ENV=development

# 微信小程序配置
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret

# Gemini API配置
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-vision:generateContent

# 腾讯云COS配置
TENCENT_SECRET_ID=your_tencent_secret_id
TENCENT_SECRET_KEY=your_tencent_secret_key
TENCENT_COS_BUCKET=your-cos-bucket-name
TENCENT_COS_REGION=ap-guangzhou

# 文件上传配置
MAX_FILE_SIZE=5242880
```

### 4. 初始化数据库

```bash
npm run init-db
```

### 5. 启动服务

开发环境：
```bash
npm run dev
```

生产环境：
```bash
npm start
```

## API文档

### 认证相关

- `POST /api/auth/wx-login` - 微信小程序登录
- `POST /api/auth/refresh` - 刷新token
- `GET /api/auth/verify` - 验证token

### 用户管理

- `GET /api/users/profile` - 获取用户信息
- `PUT /api/users/profile` - 更新用户信息
- `PUT /api/users/goals` - 更新每日目标
- `GET /api/users/health-metrics` - 获取健康指标

### 食物管理

- `GET /api/food/search` - 搜索食物
- `GET /api/food/barcode/:barcode` - 条形码查询
- `GET /api/food/popular` - 热门食物
- `POST /api/food/entries` - 添加食物记录
- `GET /api/food/entries` - 获取食物记录
- `DELETE /api/food/entries/:id` - 删除食物记录

### 运动管理

- `POST /api/exercise/entries` - 添加运动记录
- `GET /api/exercise/entries` - 获取运动记录
- `DELETE /api/exercise/entries/:id` - 删除运动记录
- `POST /api/exercise/calculate-calories` - 计算运动消耗

### 水分追踪

- `POST /api/water/entries` - 添加饮水记录
- `GET /api/water/entries` - 获取饮水记录
- `DELETE /api/water/entries/:id` - 删除饮水记录
- `GET /api/water/progress` - 获取饮水进度

### 统计分析

- `GET /api/stats/daily` - 每日统计
- `GET /api/stats/weekly` - 周统计
- `GET /api/stats/monthly` - 月统计
- `GET /api/stats/nutrition-trends` - 营养趋势

### AI服务

- `POST /api/ai/recognize-food` - 食物图片识别
- `GET /api/ai/recommendations` - 获取AI建议

### 文件上传

- `POST /api/upload/image` - 上传单张图片
- `POST /api/upload/images` - 批量上传图片
- `DELETE /api/upload/image` - 删除图片
- `GET /api/upload/signature` - 获取上传签名

## 数据库结构

### 主要数据表

- `users` - 用户信息表
- `food_database` - 食物数据库
- `food_entries` - 食物记录表
- `exercise_entries` - 运动记录表
- `water_entries` - 饮水记录表
- `search_history` - 搜索历史表
- `ai_recommendations` - AI建议表

## 部署指南

### 开发环境部署

1. 克隆代码并安装依赖
2. 配置环境变量
3. 初始化数据库
4. 启动开发服务器

### 生产环境部署

#### 使用PM2部署

1. 安装PM2：
```bash
npm install -g pm2
```

2. 创建PM2配置文件 `ecosystem.config.js`：
```javascript
module.exports = {
  apps: [{
    name: 'cal-ai-backend',
    script: 'server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
}
```

3. 启动生产服务：
```bash
pm2 start ecosystem.config.js --env production
```

#### 使用Docker部署

1. 创建Dockerfile：
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

2. 构建和运行：
```bash
docker build -t cal-ai-backend .
docker run -p 3000:3000 --env-file .env cal-ai-backend
```

### 云服务器部署

推荐使用以下云服务：
- **服务器**: 腾讯云CVM、阿里云ECS
- **数据库**: 腾讯云MySQL、阿里云RDS
- **存储**: 腾讯云COS、阿里云OSS
- **CDN**: 腾讯云CDN、阿里云CDN

## 监控和日志

### 健康检查

访问 `GET /health` 端点检查服务状态。

### 日志管理

生产环境建议使用专业的日志管理服务：
- 腾讯云CLS
- 阿里云SLS
- ELK Stack

### 性能监控

推荐使用：
- New Relic
- 腾讯云监控
- 阿里云监控

## 安全建议

1. **环境变量**: 妥善保管所有密钥和敏感信息
2. **HTTPS**: 生产环境必须使用HTTPS
3. **防火墙**: 配置适当的防火墙规则
4. **数据库**: 使用强密码，限制访问权限
5. **备份**: 定期备份数据库和重要文件
6. **更新**: 及时更新依赖包和系统补丁

## 故障排除

### 常见问题

1. **数据库连接失败**
   - 检查数据库服务是否启动
   - 验证连接参数是否正确
   - 确认网络连接正常

2. **文件上传失败**
   - 检查腾讯云COS配置
   - 验证存储桶权限设置
   - 确认文件大小限制

3. **AI识别失败**
   - 检查Gemini API密钥
   - 验证网络连接
   - 确认API调用频率限制

## 开发指南

### 代码规范

- 使用ESLint进行代码检查
- 遵循JavaScript Standard Style
- 添加适当的注释和文档

### 测试

```bash
# 运行测试
npm test

# 测试覆盖率
npm run test:coverage
```

### 贡献指南

1. Fork项目
2. 创建功能分支
3. 提交代码
4. 创建Pull Request

## 许可证

MIT License

## 联系方式

如有问题或建议，请联系开发团队。