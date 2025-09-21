---
inclusion: always
---

# Cal AI 卡路里追踪应用项目概述

## 项目简介

Cal AI 是一个基于人工智能的智能卡路里追踪应用，采用前后端分离架构：
- **前端**: 微信小程序，提供用户交互界面
- **后端**: Node.js + Express + MySQL，提供API服务和数据管理

## 核心功能

### 🤖 AI食物识别
- 使用 Google Gemini API 进行食物图片识别
- 自动识别食物类型和营养成分
- 支持拍照和相册选择

### 📊 营养追踪
- 详细的营养成分分析（卡路里、蛋白质、碳水化合物、脂肪等）
- 每日营养摄入统计
- 营养目标设定和进度追踪

### 🏃 运动记录
- 多种运动类型支持
- 卡路里消耗计算
- 运动时长和强度记录

### 💧 水分追踪
- 每日饮水量记录
- 饮水目标设定
- 饮水提醒功能

### 📈 数据统计
- 每日/周/月统计报表
- 体重变化趋势
- 营养摄入分析图表

## 技术架构

### 前端技术栈
- **微信小程序**: 原生开发框架
- **JavaScript ES6+**: 编程语言
- **WXSS**: 样式语言
- **WeUI**: UI组件库

### 后端技术栈
- **Node.js 16+**: 运行环境
- **Express.js**: Web框架
- **MySQL 8.0+**: 关系型数据库
- **JWT**: 用户认证
- **腾讯云COS**: 文件存储
- **Google Gemini API**: AI识别服务
- **Joi**: 数据验证
- **Multer**: 文件上传

## 项目结构

```
calorieAI/
├── frontend/           # 微信小程序前端
│   ├── pages/         # 页面文件
│   ├── services/      # 服务层
│   ├── models/        # 数据模型
│   ├── utils/         # 工具函数
│   └── ...
├── backend/           # Node.js后端
│   ├── routes/        # API路由
│   ├── middleware/    # 中间件
│   ├── config/        # 配置文件
│   ├── database/      # 数据库相关
│   └── ...
└── .kiro/            # Kiro配置
```

## 开发规范

### 代码风格
- 使用 ES6+ 语法特性
- 遵循 JavaScript Standard Style
- 保持代码注释完整性
- 使用有意义的变量和函数命名

### 文件命名
- 页面文件使用 kebab-case
- JavaScript 文件使用 PascalCase
- 数据库表名使用 snake_case
- API 路由使用 kebab-case

### 数据库设计
- 使用合适的数据类型
- 建立必要的索引
- 保持数据一致性
- 遵循第三范式

## 环境配置

### 必需的环境变量
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`: 数据库连接
- `WECHAT_APP_ID`, `WECHAT_APP_SECRET`: 微信小程序配置
- `GEMINI_API_KEY`: Google Gemini API密钥
- `TENCENT_SECRET_ID`, `TENCENT_SECRET_KEY`: 腾讯云COS配置
- `JWT_SECRET`: JWT签名密钥

### 开发工具
- 微信开发者工具（前端开发）
- VS Code 或其他代码编辑器
- MySQL Workbench（数据库管理）
- Postman（API测试）

## 部署流程

### 后端部署
1. 服务器环境准备（Node.js + MySQL）
2. 环境变量配置
3. 数据库初始化
4. PM2 进程管理
5. Nginx 反向代理

### 前端部署
1. 微信开发者工具上传代码
2. 微信公众平台配置域名
3. 版本管理和审核发布

## 安全考虑

- 用户输入验证和过滤
- SQL注入防护
- XSS攻击防护
- 文件上传安全检查
- API访问频率限制
- 敏感信息加密存储