---
inclusion: always
---

# 编码规范和最佳实践

## JavaScript 编码规范

### 基本规范
- 使用 2 个空格缩进，不使用 tab
- 行末不留空格
- 文件末尾保留一个空行
- 使用单引号而非双引号
- 语句末尾使用分号

### 变量命名
```javascript
// 使用 camelCase 命名变量和函数
const userName = 'john_doe';
const calculateCalories = () => {};

// 使用 PascalCase 命名类和构造函数
class FoodEntry {}
const UserModel = require('./models/User');

// 使用 UPPER_SNAKE_CASE 命名常量
const API_BASE_URL = 'https://api.example.com';
const MAX_FILE_SIZE = 5 * 1024 * 1024;
```

### 函数编写
```javascript
// 优先使用箭头函数
const processFood = (foodData) => {
  return foodData.map(item => ({
    ...item,
    calories: item.calories || 0
  }));
};

// 异步函数使用 async/await
const fetchUserData = async (userId) => {
  try {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error('获取用户数据失败:', error);
    throw error;
  }
};
```

### 错误处理
```javascript
// 统一的错误处理格式
const handleApiError = (error, res) => {
  console.error('API错误:', error);
  
  if (error.code === 'VALIDATION_ERROR') {
    return res.status(400).json({
      success: false,
      error: error.message,
      details: error.details
    });
  }
  
  return res.status(500).json({
    success: false,
    error: '服务器内部错误'
  });
};
```

## 微信小程序编码规范

### 页面结构
```javascript
// 页面 JS 文件结构
Page({
  data: {
    // 页面数据
  },
  
  onLoad(options) {
    // 页面加载
  },
  
  onShow() {
    // 页面显示
  },
  
  // 事件处理函数
  handleButtonClick() {
    // 处理逻辑
  },
  
  // 私有方法使用下划线前缀
  _formatData(data) {
    // 数据格式化
  }
});
```

### 样式规范
```css
/* 使用 BEM 命名方式 */
.food-card {
  padding: 20rpx;
  margin: 10rpx;
}

.food-card__title {
  font-size: 32rpx;
  font-weight: bold;
}

.food-card__content {
  color: #666;
}

.food-card--selected {
  background-color: #e8f5e8;
}
```

## Node.js 后端编码规范

### 路由结构
```javascript
// routes/food.js
const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { validateFoodEntry } = require('../middleware/validation');

const router = express.Router();

// GET /api/food/search
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { query, page = 1, limit = 20 } = req.query;
    
    // 业务逻辑
    const results = await foodService.search(query, page, limit);
    
    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    handleApiError(error, res);
  }
});

module.exports = router;
```

### 数据库操作
```javascript
// 使用参数化查询防止SQL注入
const getUserFoodEntries = async (userId, date) => {
  const query = `
    SELECT id, food_name, calories, protein, carbs, fat, created_at
    FROM food_entries 
    WHERE user_id = ? AND DATE(created_at) = ?
    ORDER BY created_at DESC
  `;
  
  const [rows] = await pool.execute(query, [userId, date]);
  return rows;
};

// 事务处理
const createFoodEntryWithNutrition = async (userId, foodData) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    // 插入食物记录
    const [foodResult] = await connection.execute(
      'INSERT INTO food_entries (user_id, food_name, calories) VALUES (?, ?, ?)',
      [userId, foodData.name, foodData.calories]
    );
    
    // 插入营养信息
    await connection.execute(
      'INSERT INTO nutrition_details (entry_id, protein, carbs, fat) VALUES (?, ?, ?, ?)',
      [foodResult.insertId, foodData.protein, foodData.carbs, foodData.fat]
    );
    
    await connection.commit();
    return foodResult.insertId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};
```

## API 设计规范

### RESTful API 设计
```javascript
// 资源命名使用复数形式
GET    /api/food/entries      // 获取食物记录列表
POST   /api/food/entries      // 创建食物记录
GET    /api/food/entries/:id  // 获取单个食物记录
PUT    /api/food/entries/:id  // 更新食物记录
DELETE /api/food/entries/:id  // 删除食物记录

// 嵌套资源
GET    /api/users/:id/food-entries  // 获取用户的食物记录
POST   /api/users/:id/goals         // 设置用户目标
```

### 响应格式标准化
```javascript
// 成功响应
{
  "success": true,
  "data": {
    "id": 123,
    "name": "苹果",
    "calories": 52
  },
  "message": "操作成功"
}

// 错误响应
{
  "success": false,
  "error": "参数验证失败",
  "details": {
    "field": "calories",
    "message": "卡路里必须是正数"
  }
}

// 列表响应
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

## 数据验证规范

### 使用 Joi 进行数据验证
```javascript
const Joi = require('joi');

const foodEntrySchema = Joi.object({
  foodName: Joi.string().min(1).max(100).required(),
  calories: Joi.number().positive().required(),
  protein: Joi.number().min(0).optional(),
  carbs: Joi.number().min(0).optional(),
  fat: Joi.number().min(0).optional(),
  servingSize: Joi.number().positive().default(1)
});

const validateFoodEntry = (req, res, next) => {
  const { error, value } = foodEntrySchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: '数据验证失败',
      details: error.details
    });
  }
  
  req.validatedData = value;
  next();
};
```

## 安全编码规范

### 输入验证和过滤
```javascript
// 防止XSS攻击
const sanitizeInput = (input) => {
  return input
    .replace(/[<>]/g, '')
    .trim()
    .substring(0, 1000); // 限制长度
};

// 文件上传安全检查
const validateImageFile = (file) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB
  
  if (!allowedTypes.includes(file.mimetype)) {
    throw new Error('不支持的文件类型');
  }
  
  if (file.size > maxSize) {
    throw new Error('文件大小超出限制');
  }
};
```

### 环境变量管理
```javascript
// config/database.js
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
};

// 验证必需的环境变量
const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'JWT_SECRET'];
requiredEnvVars.forEach(varName => {
  if (!process.env[varName]) {
    throw new Error(`缺少必需的环境变量: ${varName}`);
  }
});
```

## 测试规范

### 单元测试
```javascript
// tests/services/foodService.test.js
const { expect } = require('chai');
const foodService = require('../../services/foodService');

describe('FoodService', () => {
  describe('calculateNutrition', () => {
    it('应该正确计算营养成分', () => {
      const foodData = {
        calories: 100,
        protein: 10,
        servingSize: 2
      };
      
      const result = foodService.calculateNutrition(foodData);
      
      expect(result.totalCalories).to.equal(200);
      expect(result.totalProtein).to.equal(20);
    });
  });
});
```

## 日志记录规范

### 统一的日志格式
```javascript
const logger = require('./config/logger');

// 信息日志
logger.info('用户登录成功', { userId: 123, timestamp: new Date() });

// 错误日志
logger.error('数据库连接失败', { 
  error: error.message, 
  stack: error.stack,
  timestamp: new Date()
});

// 业务日志
logger.business('食物记录创建', {
  userId: 123,
  foodName: '苹果',
  calories: 52,
  timestamp: new Date()
});
```

## 性能优化规范

### 数据库查询优化
```javascript
// 使用索引
CREATE INDEX idx_user_date ON food_entries(user_id, created_at);

// 分页查询
const getFoodEntries = async (userId, page = 1, limit = 20) => {
  const offset = (page - 1) * limit;
  const query = `
    SELECT * FROM food_entries 
    WHERE user_id = ? 
    ORDER BY created_at DESC 
    LIMIT ? OFFSET ?
  `;
  return await pool.execute(query, [userId, limit, offset]);
};
```

### 缓存策略
```javascript
// 使用内存缓存热点数据
const cache = new Map();

const getCachedFoodData = async (foodId) => {
  const cacheKey = `food_${foodId}`;
  
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }
  
  const foodData = await database.getFoodById(foodId);
  cache.set(cacheKey, foodData);
  
  // 设置过期时间
  setTimeout(() => cache.delete(cacheKey), 5 * 60 * 1000); // 5分钟
  
  return foodData;
};
```