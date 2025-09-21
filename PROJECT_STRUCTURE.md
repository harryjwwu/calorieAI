# 项目结构说明

## 概述

Cal AI 卡路里追踪应用采用前后端分离架构：
- **前端**: 微信小程序 (frontend/)
- **后端**: Node.js + Express + MySQL (backend/)

## 目录结构

```
calorieAI/
├── frontend/                    # 微信小程序前端
│   ├── pages/                  # 小程序页面
│   │   ├── home/              # 首页
│   │   ├── add-food/          # 添加食物
│   │   ├── photo-recognition/ # 拍照识别
│   │   ├── food-search/       # 食物搜索
│   │   ├── progress/          # 进度统计
│   │   ├── water-tracking/    # 水分追踪
│   │   ├── settings/          # 设置页面
│   │   ├── exercise/          # 运动记录
│   │   └── login/             # 登录页面
│   ├── services/              # 服务层
│   │   ├── AuthService.js     # 认证服务
│   │   ├── DataService.js     # 数据服务
│   │   └── AIRecommendationService.js # AI建议服务
│   ├── models/                # 数据模型
│   │   ├── User.js            # 用户模型
│   │   ├── FoodEntry.js       # 食物记录模型
│   │   ├── ExerciseEntry.js   # 运动记录模型
│   │   └── WaterEntry.js      # 饮水记录模型
│   ├── utils/                 # 工具函数
│   │   ├── request.js         # 网络请求
│   │   ├── storage.js         # 本地存储
│   │   └── util.js            # 通用工具
│   ├── images/                # 图片资源
│   │   └── README.md          # 图片资源说明
│   ├── UI/                    # UI设计稿
│   │   ├── 首页.jpg
│   │   ├── 记录食物.jpg
│   │   ├── 扫描食物.jpg
│   │   ├── 进展.jpg
│   │   ├── 设置.jpg
│   │   └── ...
│   ├── app.js                 # 小程序入口
│   ├── app.json               # 小程序配置
│   ├── app.wxss               # 全局样式
│   ├── project.config.json    # 项目配置
│   ├── sitemap.json           # 站点地图
│   └── README.md              # 前端说明文档
├── backend/                    # Node.js后端服务
│   ├── routes/                # 路由层
│   │   ├── auth.js            # 认证路由
│   │   ├── users.js           # 用户管理
│   │   ├── food.js            # 食物管理
│   │   ├── exercise.js        # 运动管理
│   │   ├── water.js           # 水分追踪
│   │   ├── stats.js           # 统计分析
│   │   ├── ai.js              # AI服务
│   │   └── upload.js          # 文件上传
│   ├── middleware/            # 中间件
│   │   ├── auth.js            # 认证中间件
│   │   ├── validation.js      # 数据验证
│   │   └── upload.js          # 上传中间件
│   ├── config/                # 配置文件
│   │   ├── database.js        # 数据库配置
│   │   └── cos.js             # 腾讯云COS配置
│   ├── database/              # 数据库相关
│   │   ├── schema.sql         # 数据库结构
│   │   └── seed.sql           # 初始数据
│   ├── docs/                  # 文档
│   │   └── COS_UPLOAD_GUIDE.md # COS上传指南
│   ├── server.js              # 服务器入口
│   ├── package.json           # 依赖配置
│   ├── .env.example           # 环境变量示例
│   └── README.md              # 后端说明文档
├── .kiro/                     # Kiro IDE配置
│   └── specs/                 # 项目规格文档
├── .vscode/                   # VS Code配置
├── haishang_erp_reference/    # 参考项目（被忽略）
├── .gitignore                 # Git忽略配置
├── README.md                  # 项目主文档
└── PROJECT_STRUCTURE.md       # 本文档
```

## 技术栈

### 前端 (微信小程序)
- **框架**: 微信小程序原生开发
- **语言**: JavaScript ES6+
- **样式**: WXSS
- **状态管理**: 小程序全局状态
- **UI组件**: WeUI + 自定义组件

### 后端 (Node.js)
- **运行环境**: Node.js 16+
- **Web框架**: Express.js
- **数据库**: MySQL 8.0+
- **认证**: JWT
- **文件存储**: 腾讯云COS
- **AI服务**: Google Gemini API
- **参数验证**: Joi
- **文件上传**: Multer

## 开发流程

### 1. 环境准备
```bash
# 安装Node.js 16+
# 安装MySQL 8.0+
# 下载微信开发者工具
# 申请微信小程序账号
# 申请腾讯云COS服务
# 获取Google Gemini API密钥
```

### 2. 后端开发
```bash
cd backend
npm install
cp .env.example .env
# 配置环境变量
npm run init-db
npm run dev
```

### 3. 前端开发
```bash
# 使用微信开发者工具打开 frontend 目录
# 配置小程序AppID
# 修改 utils/request.js 中的API地址
# 开始开发调试
```

## 部署说明

### 后端部署
1. **服务器准备**: 云服务器 + MySQL + 域名
2. **环境配置**: 配置生产环境变量
3. **数据库初始化**: 执行schema.sql和seed.sql
4. **服务启动**: 使用PM2管理进程
5. **反向代理**: 使用Nginx配置HTTPS

### 前端部署
1. **代码上传**: 微信开发者工具上传代码
2. **域名配置**: 微信公众平台配置服务器域名
3. **版本管理**: 设置体验版和正式版
4. **审核发布**: 提交微信审核并发布

## 数据流向

```
微信小程序 <-> Node.js API <-> MySQL数据库
     |              |
     |              └-> 腾讯云COS (文件存储)
     |              └-> Google Gemini API (AI识别)
     |
     └-> 微信登录授权
```

## 核心功能模块

### 用户认证流程
1. 微信小程序获取用户授权
2. 后端验证微信登录凭证
3. 生成JWT token返回前端
4. 前端存储token用于后续请求

### 食物识别流程
1. 用户拍照或选择图片
2. 上传图片到腾讯云COS
3. 调用Gemini API识别食物
4. 返回识别结果和营养信息
5. 用户确认后保存记录

### 数据统计流程
1. 从数据库查询用户记录
2. 计算营养摄入和消耗
3. 生成统计图表数据
4. 前端渲染可视化图表

## 安全考虑

### 前端安全
- 用户输入验证
- 敏感信息加密存储
- 网络请求HTTPS
- 用户权限控制

### 后端安全
- JWT token验证
- 数据库参数化查询
- 文件上传类型限制
- API访问频率限制
- 环境变量保护

## 性能优化

### 前端优化
- 图片懒加载
- 数据缓存策略
- 页面预加载
- 组件复用

### 后端优化
- 数据库索引优化
- API响应缓存
- 文件CDN加速
- 数据库连接池

## 监控和维护

### 日志监控
- 应用访问日志
- 错误异常日志
- 性能监控指标
- 用户行为分析

### 数据备份
- 数据库定期备份
- 文件存储备份
- 配置文件备份
- 代码版本管理

## 扩展计划

### 功能扩展
- 社交分享功能
- 健康报告生成
- 营养师咨询
- 健康挑战活动

### 技术扩展
- 微服务架构
- 容器化部署
- 自动化测试
- CI/CD流水线