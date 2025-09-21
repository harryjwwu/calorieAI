# Kiro Steering 文件说明

本目录包含了 Cal AI 卡路里追踪应用项目的 Kiro AI 指导文件，这些文件为 AI 助手提供项目上下文和开发指导。

## Steering 文件列表

### 1. project-overview.md
**包含策略**: `inclusion: always`
**用途**: 项目总体概述和架构说明
**内容**:
- 项目简介和核心功能
- 技术架构和技术栈
- 项目结构说明
- 开发规范概述
- 环境配置要求
- 部署流程概述
- 安全考虑

### 2. coding-standards.md
**包含策略**: `inclusion: always`
**用途**: 编码规范和最佳实践
**内容**:
- JavaScript 编码规范
- 微信小程序开发规范
- Node.js 后端编码规范
- API 设计规范
- 数据验证规范
- 安全编码规范
- 测试规范
- 日志记录规范
- 性能优化规范

### 3. api-design.md
**包含策略**: `inclusion: fileMatch`
**文件匹配模式**: `backend/routes/*.js`
**用途**: API 设计规范和接口文档
**内容**:
- RESTful API 设计原则
- 统一响应格式
- 认证和授权机制
- 详细的 API 路由规范
- 错误处理规范
- 数据验证规范
- API 版本控制
- 性能优化策略

### 4. database-design.md
**包含策略**: `inclusion: fileMatch`
**文件匹配模式**: `backend/database/*.sql`
**用途**: 数据库设计规范和表结构
**内容**:
- 数据库设计原则
- 命名规范
- 核心表结构定义
- 索引策略
- 性能优化
- 数据备份和恢复
- 数据安全

### 5. frontend-development.md
**包含策略**: `inclusion: fileMatch`
**文件匹配模式**: `frontend/**/*.js`
**用途**: 微信小程序前端开发规范
**内容**:
- 微信小程序开发规范
- 页面开发规范
- 组件开发规范
- 服务层开发规范
- 工具函数规范
- 错误处理规范
- 性能优化规范
- 微信 API 封装

### 6. deployment-guide.md
**包含策略**: `inclusion: manual`
**用途**: 部署和运维指南
**内容**:
- 部署环境准备
- 后端服务部署
- 前端小程序部署
- SSL 证书配置
- 监控和日志
- 数据库备份和恢复
- 性能优化
- 安全加固
- 故障排除
- 更新部署流程

## 使用说明

### Inclusion 策略说明

1. **always**: 这些文件会在所有 AI 对话中自动包含，提供基础的项目上下文
2. **fileMatch**: 当用户打开或编辑匹配模式的文件时，相关的 steering 文件会自动包含
3. **manual**: 需要用户手动通过 `#steering-file-name` 的方式引用

### 如何使用

1. **自动包含**: `project-overview.md` 和 `coding-standards.md` 会自动为所有对话提供上下文
2. **文件匹配**: 当编辑后端路由文件时，`api-design.md` 会自动包含；编辑数据库文件时，`database-design.md` 会自动包含；编辑前端文件时，`frontend-development.md` 会自动包含
3. **手动引用**: 需要部署相关信息时，可以使用 `#deployment-guide` 来引用部署指南

### 维护建议

1. **定期更新**: 随着项目发展，及时更新 steering 文件内容
2. **保持同步**: 确保 steering 文件与实际代码和架构保持同步
3. **添加新文件**: 根据项目需要，可以添加新的 steering 文件
4. **优化匹配模式**: 根据实际使用情况，调整文件匹配模式

## 文件引用示例

### 在代码中引用其他文件
可以在 steering 文件中使用 `#[[file:relative_file_path]]` 来引用项目中的其他文件：

```markdown
参考数据库结构文件：#[[file:backend/database/schema.sql]]
参考 API 路由实现：#[[file:backend/routes/food.js]]
参考前端页面实现：#[[file:frontend/pages/home/home.js]]
```

### 在对话中手动引用
用户可以在对话中使用以下方式引用特定的 steering 文件：

- `#project-overview` - 引用项目概述
- `#coding-standards` - 引用编码规范
- `#api-design` - 引用 API 设计规范
- `#database-design` - 引用数据库设计
- `#frontend-development` - 引用前端开发规范
- `#deployment-guide` - 引用部署指南

## 最佳实践

1. **保持简洁**: 每个 steering 文件应该专注于特定的主题
2. **结构清晰**: 使用清晰的标题和章节结构
3. **实例丰富**: 提供具体的代码示例和配置示例
4. **及时更新**: 随着项目演进，及时更新相关内容
5. **交叉引用**: 适当使用文件引用来避免重复内容