---
inclusion: fileMatch
fileMatchPattern: 'backend/database/*.sql'
---

# 数据库设计规范和表结构

## 数据库设计原则

### 命名规范
- 表名使用 `snake_case` 格式，使用复数形式
- 字段名使用 `snake_case` 格式
- 主键统一命名为 `id`
- 外键命名为 `表名_id` 格式
- 索引命名为 `idx_表名_字段名` 格式
- 唯一约束命名为 `uk_表名_字段名` 格式

### 数据类型选择
- 主键使用 `INT UNSIGNED AUTO_INCREMENT`
- 字符串使用 `VARCHAR` 并指定合适长度
- 文本内容使用 `TEXT` 类型
- 金额使用 `DECIMAL(10,2)` 类型
- 日期时间使用 `DATETIME` 类型
- 布尔值使用 `TINYINT(1)` 类型

### 字段设计
- 每个表都包含 `created_at` 和 `updated_at` 字段
- 软删除使用 `deleted_at` 字段
- 状态字段使用 `ENUM` 类型
- 必要字段设置 `NOT NULL` 约束

## 核心表结构

### 用户表 (users)
```sql
CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  wechat_openid VARCHAR(100) NOT NULL UNIQUE COMMENT '微信OpenID',
  wechat_unionid VARCHAR(100) NULL COMMENT '微信UnionID',
  nick_name VARCHAR(100) NOT NULL COMMENT '用户昵称',
  avatar_url VARCHAR(500) NULL COMMENT '头像URL',
  gender ENUM('male', 'female', 'unknown') DEFAULT 'unknown' COMMENT '性别',
  age TINYINT UNSIGNED NULL COMMENT '年龄',
  height DECIMAL(5,2) NULL COMMENT '身高(cm)',
  weight DECIMAL(5,2) NULL COMMENT '体重(kg)',
  activity_level ENUM('sedentary', 'light', 'moderate', 'active', 'very_active') DEFAULT 'moderate' COMMENT '活动水平',
  daily_calorie_goal INT UNSIGNED DEFAULT 2000 COMMENT '每日卡路里目标',
  daily_protein_goal INT UNSIGNED DEFAULT 120 COMMENT '每日蛋白质目标(g)',
  daily_carb_goal INT UNSIGNED DEFAULT 250 COMMENT '每日碳水化合物目标(g)',
  daily_fat_goal INT UNSIGNED DEFAULT 70 COMMENT '每日脂肪目标(g)',
  daily_water_goal INT UNSIGNED DEFAULT 2000 COMMENT '每日饮水目标(ml)',
  timezone VARCHAR(50) DEFAULT 'Asia/Shanghai' COMMENT '时区',
  is_active TINYINT(1) DEFAULT 1 COMMENT '是否激活',
  last_login_at DATETIME NULL COMMENT '最后登录时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX idx_users_wechat_openid (wechat_openid),
  INDEX idx_users_created_at (created_at),
  INDEX idx_users_last_login (last_login_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';
```

### 食物数据库表 (food_database)
```sql
CREATE TABLE food_database (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL COMMENT '食物名称',
  name_en VARCHAR(200) NULL COMMENT '英文名称',
  brand VARCHAR(100) NULL COMMENT '品牌',
  barcode VARCHAR(50) NULL COMMENT '条形码',
  category VARCHAR(100) NOT NULL COMMENT '食物分类',
  subcategory VARCHAR(100) NULL COMMENT '子分类',
  
  -- 营养成分 (每100g)
  calories DECIMAL(8,2) NOT NULL COMMENT '卡路里(kcal/100g)',
  protein DECIMAL(8,2) DEFAULT 0 COMMENT '蛋白质(g/100g)',
  carbohydrates DECIMAL(8,2) DEFAULT 0 COMMENT '碳水化合物(g/100g)',
  fat DECIMAL(8,2) DEFAULT 0 COMMENT '脂肪(g/100g)',
  fiber DECIMAL(8,2) DEFAULT 0 COMMENT '膳食纤维(g/100g)',
  sugar DECIMAL(8,2) DEFAULT 0 COMMENT '糖分(g/100g)',
  sodium DECIMAL(8,2) DEFAULT 0 COMMENT '钠(mg/100g)',
  cholesterol DECIMAL(8,2) DEFAULT 0 COMMENT '胆固醇(mg/100g)',
  
  -- 维生素和矿物质
  vitamin_a DECIMAL(8,2) DEFAULT 0 COMMENT '维生素A(μg/100g)',
  vitamin_c DECIMAL(8,2) DEFAULT 0 COMMENT '维生素C(mg/100g)',
  calcium DECIMAL(8,2) DEFAULT 0 COMMENT '钙(mg/100g)',
  iron DECIMAL(8,2) DEFAULT 0 COMMENT '铁(mg/100g)',
  
  serving_size VARCHAR(50) DEFAULT '100g' COMMENT '标准份量',
  serving_unit VARCHAR(20) DEFAULT 'g' COMMENT '份量单位',
  
  image_url VARCHAR(500) NULL COMMENT '食物图片URL',
  description TEXT NULL COMMENT '食物描述',
  
  is_verified TINYINT(1) DEFAULT 0 COMMENT '是否已验证',
  is_active TINYINT(1) DEFAULT 1 COMMENT '是否激活',
  source VARCHAR(100) DEFAULT 'manual' COMMENT '数据来源',
  
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX idx_food_name (name),
  INDEX idx_food_category (category),
  INDEX idx_food_barcode (barcode),
  INDEX idx_food_calories (calories),
  FULLTEXT idx_food_search (name, name_en, brand, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='食物数据库表';
```

### 食物记录表 (food_entries)
```sql
CREATE TABLE food_entries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  food_id INT UNSIGNED NULL COMMENT '食物ID',
  food_name VARCHAR(200) NOT NULL COMMENT '食物名称',
  
  -- 实际摄入量
  serving_size DECIMAL(8,2) NOT NULL DEFAULT 1 COMMENT '份量大小',
  serving_unit VARCHAR(20) DEFAULT 'g' COMMENT '份量单位',
  
  -- 计算后的营养成分
  calories DECIMAL(8,2) NOT NULL COMMENT '实际卡路里',
  protein DECIMAL(8,2) DEFAULT 0 COMMENT '实际蛋白质(g)',
  carbohydrates DECIMAL(8,2) DEFAULT 0 COMMENT '实际碳水化合物(g)',
  fat DECIMAL(8,2) DEFAULT 0 COMMENT '实际脂肪(g)',
  fiber DECIMAL(8,2) DEFAULT 0 COMMENT '实际膳食纤维(g)',
  
  meal_type ENUM('breakfast', 'lunch', 'dinner', 'snack') NOT NULL COMMENT '餐次类型',
  consumed_at DATETIME NOT NULL COMMENT '摄入时间',
  
  image_url VARCHAR(500) NULL COMMENT '食物图片URL',
  notes TEXT NULL COMMENT '备注',
  
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (food_id) REFERENCES food_database(id) ON DELETE SET NULL,
  
  INDEX idx_food_entries_user_date (user_id, consumed_at),
  INDEX idx_food_entries_meal_type (meal_type),
  INDEX idx_food_entries_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='食物记录表';
```

### 运动类型表 (exercise_types)
```sql
CREATE TABLE exercise_types (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL COMMENT '运动名称',
  name_en VARCHAR(100) NULL COMMENT '英文名称',
  category VARCHAR(50) NOT NULL COMMENT '运动分类',
  met_value DECIMAL(4,2) NOT NULL COMMENT 'MET值(代谢当量)',
  calories_per_minute_per_kg DECIMAL(6,4) NOT NULL COMMENT '每分钟每公斤消耗卡路里',
  description TEXT NULL COMMENT '运动描述',
  icon_url VARCHAR(500) NULL COMMENT '图标URL',
  is_active TINYINT(1) DEFAULT 1 COMMENT '是否激活',
  
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX idx_exercise_types_category (category),
  INDEX idx_exercise_types_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='运动类型表';
```

### 运动记录表 (exercise_entries)
```sql
CREATE TABLE exercise_entries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  exercise_type_id INT UNSIGNED NOT NULL COMMENT '运动类型ID',
  exercise_name VARCHAR(100) NOT NULL COMMENT '运动名称',
  
  duration INT UNSIGNED NOT NULL COMMENT '运动时长(分钟)',
  intensity ENUM('low', 'moderate', 'high') DEFAULT 'moderate' COMMENT '运动强度',
  calories_burned DECIMAL(8,2) NOT NULL COMMENT '消耗卡路里',
  
  exercised_at DATETIME NOT NULL COMMENT '运动时间',
  notes TEXT NULL COMMENT '备注',
  
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (exercise_type_id) REFERENCES exercise_types(id) ON DELETE RESTRICT,
  
  INDEX idx_exercise_entries_user_date (user_id, exercised_at),
  INDEX idx_exercise_entries_type (exercise_type_id),
  INDEX idx_exercise_entries_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='运动记录表';
```

### 饮水记录表 (water_entries)
```sql
CREATE TABLE water_entries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  amount INT UNSIGNED NOT NULL COMMENT '饮水量(ml)',
  drink_type ENUM('water', 'tea', 'coffee', 'juice', 'milk', 'other') DEFAULT 'water' COMMENT '饮品类型',
  temperature ENUM('cold', 'room', 'warm', 'hot') DEFAULT 'room' COMMENT '温度',
  
  consumed_at DATETIME NOT NULL COMMENT '饮用时间',
  notes VARCHAR(200) NULL COMMENT '备注',
  
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  
  INDEX idx_water_entries_user_date (user_id, consumed_at),
  INDEX idx_water_entries_drink_type (drink_type),
  INDEX idx_water_entries_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='饮水记录表';
```

### 体重记录表 (weight_entries)
```sql
CREATE TABLE weight_entries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  weight DECIMAL(5,2) NOT NULL COMMENT '体重(kg)',
  body_fat_percentage DECIMAL(4,2) NULL COMMENT '体脂率(%)',
  muscle_mass DECIMAL(5,2) NULL COMMENT '肌肉量(kg)',
  
  measured_at DATETIME NOT NULL COMMENT '测量时间',
  notes VARCHAR(200) NULL COMMENT '备注',
  
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  
  INDEX idx_weight_entries_user_date (user_id, measured_at),
  INDEX idx_weight_entries_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='体重记录表';
```

### 搜索历史表 (search_history)
```sql
CREATE TABLE search_history (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  search_type ENUM('food', 'exercise') NOT NULL COMMENT '搜索类型',
  search_query VARCHAR(200) NOT NULL COMMENT '搜索关键词',
  result_count INT UNSIGNED DEFAULT 0 COMMENT '结果数量',
  
  searched_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '搜索时间',
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  
  INDEX idx_search_history_user_type (user_id, search_type),
  INDEX idx_search_history_query (search_query),
  INDEX idx_search_history_searched_at (searched_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='搜索历史表';
```

### AI建议表 (ai_recommendations)
```sql
CREATE TABLE ai_recommendations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  recommendation_type ENUM('nutrition', 'exercise', 'general') NOT NULL COMMENT '建议类型',
  title VARCHAR(200) NOT NULL COMMENT '建议标题',
  content TEXT NOT NULL COMMENT '建议内容',
  priority ENUM('low', 'medium', 'high') DEFAULT 'medium' COMMENT '优先级',
  
  is_read TINYINT(1) DEFAULT 0 COMMENT '是否已读',
  is_dismissed TINYINT(1) DEFAULT 0 COMMENT '是否已忽略',
  
  valid_until DATETIME NULL COMMENT '有效期至',
  
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  
  INDEX idx_ai_recommendations_user_type (user_id, recommendation_type),
  INDEX idx_ai_recommendations_priority (priority),
  INDEX idx_ai_recommendations_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI建议表';
```

### 用户设置表 (user_settings)
```sql
CREATE TABLE user_settings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  setting_key VARCHAR(100) NOT NULL COMMENT '设置键',
  setting_value TEXT NOT NULL COMMENT '设置值',
  setting_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string' COMMENT '设置类型',
  
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  
  UNIQUE KEY uk_user_settings_user_key (user_id, setting_key),
  INDEX idx_user_settings_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户设置表';
```

## 数据库索引策略

### 主要查询场景
1. **用户相关查询**: 根据用户ID查询各种记录
2. **时间范围查询**: 查询特定日期或时间段的记录
3. **食物搜索**: 根据名称、分类搜索食物
4. **统计查询**: 按日期、类型统计数据

### 索引设计原则
```sql
-- 复合索引设计
-- 用户+日期的复合索引（最常用的查询模式）
CREATE INDEX idx_food_entries_user_date ON food_entries(user_id, consumed_at);
CREATE INDEX idx_exercise_entries_user_date ON exercise_entries(user_id, exercised_at);
CREATE INDEX idx_water_entries_user_date ON water_entries(user_id, consumed_at);

-- 全文搜索索引
CREATE FULLTEXT INDEX idx_food_search ON food_database(name, name_en, brand, description);

-- 覆盖索引（包含查询所需的所有字段）
CREATE INDEX idx_food_entries_summary ON food_entries(user_id, consumed_at, calories, protein, carbohydrates, fat);
```

## 数据库性能优化

### 分区策略
```sql
-- 按月分区食物记录表（适用于大量历史数据）
ALTER TABLE food_entries 
PARTITION BY RANGE (YEAR(consumed_at) * 100 + MONTH(consumed_at)) (
  PARTITION p202401 VALUES LESS THAN (202402),
  PARTITION p202402 VALUES LESS THAN (202403),
  PARTITION p202403 VALUES LESS THAN (202404),
  -- ... 更多分区
  PARTITION p_future VALUES LESS THAN MAXVALUE
);
```

### 查询优化
```sql
-- 使用合适的数据类型和长度
-- 避免使用 SELECT *
-- 使用 LIMIT 限制结果集大小
-- 合理使用 JOIN 和子查询

-- 示例：优化的每日统计查询
SELECT 
  DATE(consumed_at) as date,
  SUM(calories) as total_calories,
  SUM(protein) as total_protein,
  SUM(carbohydrates) as total_carbs,
  SUM(fat) as total_fat
FROM food_entries 
WHERE user_id = ? 
  AND consumed_at >= ? 
  AND consumed_at < ?
GROUP BY DATE(consumed_at)
ORDER BY date DESC;
```

## 数据备份和恢复

### 备份策略
```sql
-- 每日全量备份
mysqldump --single-transaction --routines --triggers cal_ai_db > backup_$(date +%Y%m%d).sql

-- 增量备份（基于binlog）
mysqlbinlog --start-datetime="2024-01-01 00:00:00" --stop-datetime="2024-01-01 23:59:59" mysql-bin.000001 > incremental_backup.sql
```

### 数据归档
```sql
-- 归档超过1年的历史数据
CREATE TABLE food_entries_archive LIKE food_entries;

INSERT INTO food_entries_archive 
SELECT * FROM food_entries 
WHERE consumed_at < DATE_SUB(NOW(), INTERVAL 1 YEAR);

DELETE FROM food_entries 
WHERE consumed_at < DATE_SUB(NOW(), INTERVAL 1 YEAR);
```

## 数据安全

### 敏感数据处理
- 用户个人信息加密存储
- 定期清理过期的临时数据
- 实施数据访问权限控制
- 记录数据访问日志

### 数据完整性
```sql
-- 外键约束确保数据一致性
-- 检查约束验证数据有效性
ALTER TABLE users ADD CONSTRAINT chk_users_age CHECK (age > 0 AND age < 150);
ALTER TABLE food_entries ADD CONSTRAINT chk_food_entries_calories CHECK (calories >= 0);
ALTER TABLE exercise_entries ADD CONSTRAINT chk_exercise_entries_duration CHECK (duration > 0);
```