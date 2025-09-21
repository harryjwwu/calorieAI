# 数据库状态报告

## 📊 数据库概览

- **数据库名称**: cal_ai_db
- **字符集**: utf8mb4
- **排序规则**: utf8mb4_unicode_ci
- **MySQL 版本**: 8.3.0
- **创建时间**: 2024年

## 🗂️ 表结构统计

| 表名 | 记录数 | 字段数 | 描述 |
|------|--------|--------|------|
| users | 1 | 20 | 用户信息表 |
| food_database | 19 | 28 | 食物数据库 |
| food_entries | 4 | 17 | 食物记录表 |
| exercise_types | 10 | 11 | 运动类型表 |
| exercise_entries | 2 | 11 | 运动记录表 |
| water_entries | 4 | 9 | 饮水记录表 |
| weight_entries | 0 | 9 | 体重记录表 |
| search_history | 0 | 6 | 搜索历史表 |
| ai_recommendations | 3 | 11 | AI建议表 |
| user_settings | 0 | 7 | 用户设置表 |

**总计**: 10 个表，43 条记录

## 🔗 外键关系

数据库包含完整的外键约束，确保数据完整性：

- `food_entries.user_id` → `users.id`
- `food_entries.food_id` → `food_database.id`
- `exercise_entries.user_id` → `users.id`
- `exercise_entries.exercise_type_id` → `exercise_types.id`
- `water_entries.user_id` → `users.id`
- `weight_entries.user_id` → `users.id`
- `search_history.user_id` → `users.id`
- `ai_recommendations.user_id` → `users.id`
- `user_settings.user_id` → `users.id`

## 📇 索引优化

### 主要索引
- **唯一索引**: 确保数据唯一性
  - `users.wechat_openid` (UNIQUE)
  - `user_settings(user_id, setting_key)` (UNIQUE)

### 性能索引
- **用户查询优化**:
  - `idx_users_wechat_openid`
  - `idx_users_created_at`

- **时间范围查询优化**:
  - `idx_food_entries_user_date(user_id, consumed_at)`
  - `idx_exercise_entries_user_date(user_id, exercised_at)`
  - `idx_water_entries_user_date(user_id, consumed_at)`

- **分类查询优化**:
  - `idx_food_name`
  - `idx_food_category`

## 🌱 种子数据

### 运动类型数据 (10条)
- 跑步、快走、游泳、骑自行车
- 瑜伽、举重、篮球、足球
- 羽毛球、乒乓球

### 食物数据库 (19条)
- **水果类**: 苹果、香蕉、橙子、葡萄
- **蔬菜类**: 西红柿、黄瓜、胡萝卜、菠菜
- **主食类**: 白米饭、全麦面包、燕麦
- **蛋白质类**: 鸡胸肉、鸡蛋、牛奶、豆腐
- **坚果类**: 核桃、杏仁
- **零食类**: 薯片、巧克力

### 测试数据
- 1个测试用户
- 4条食物记录
- 2条运动记录
- 4条饮水记录
- 3条AI建议

## ✅ 数据完整性检查

- ✅ **用户表**: OpenID 唯一性正常
- ✅ **食物记录**: 用户外键完整性正常
- ✅ **运动记录**: 用户外键完整性正常
- ✅ **外键约束**: 所有外键关系正常
- ✅ **索引结构**: 索引创建完整

## 🚀 可用的数据库脚本

| 脚本命令 | 功能描述 |
|----------|----------|
| `npm run test-db` | 测试数据库连接 |
| `npm run simple-init` | 初始化数据库和表结构 |
| `npm run seed-data` | 插入种子数据 |
| `npm run check-db` | 检查数据库状态 |

## 📋 下一步操作

1. **启动后端服务**:
   ```bash
   cd backend
   npm run dev
   ```

2. **测试API接口**:
   - 用户认证: `POST /api/auth/wx-login`
   - 食物搜索: `GET /api/food/search`
   - 添加食物记录: `POST /api/food/entries`

3. **前端开发**:
   - 配置微信小程序
   - 连接后端API
   - 实现用户界面

## 🔧 维护建议

### 定期维护
- 定期备份数据库
- 监控数据库性能
- 清理过期数据

### 性能优化
- 根据查询模式添加索引
- 考虑数据分区（大量数据时）
- 监控慢查询

### 安全考虑
- 定期更新数据库密码
- 限制数据库访问权限
- 启用审计日志

## 📞 技术支持

如遇到数据库相关问题，请：
1. 检查连接配置
2. 查看错误日志
3. 运行状态检查脚本
4. 参考故障排除文档