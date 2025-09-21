---
inclusion: fileMatch
fileMatchPattern: 'backend/routes/*.js'
---

# API 设计规范和接口文档

## API 设计原则

### RESTful 设计
- 使用 HTTP 动词表示操作类型
- 使用名词表示资源
- 使用复数形式命名资源
- 保持 URL 结构清晰和一致

### 统一响应格式
所有 API 响应都应遵循统一的格式：

```javascript
// 成功响应
{
  "success": true,
  "data": {}, // 或 []
  "message": "操作成功" // 可选
}

// 错误响应
{
  "success": false,
  "error": "错误描述",
  "details": {} // 可选，详细错误信息
}

// 分页响应
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

## 认证和授权

### JWT Token 认证
```javascript
// 请求头格式
Authorization: Bearer <jwt_token>

// 中间件实现
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: '缺少访问令牌'
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        error: '无效的访问令牌'
      });
    }
    req.userId = user.id;
    next();
  });
};
```

## API 路由规范

### 用户认证 (/api/auth)
```javascript
// POST /api/auth/wx-login - 微信小程序登录
{
  "code": "wx_login_code",
  "userInfo": {
    "nickName": "用户昵称",
    "avatarUrl": "头像URL"
  }
}

// 响应
{
  "success": true,
  "data": {
    "token": "jwt_token",
    "user": {
      "id": 123,
      "nickName": "用户昵称",
      "avatarUrl": "头像URL"
    }
  }
}

// GET /api/auth/verify - 验证token有效性
// 响应
{
  "success": true,
  "data": {
    "valid": true,
    "user": {
      "id": 123,
      "nickName": "用户昵称"
    }
  }
}
```

### 用户管理 (/api/users)
```javascript
// GET /api/users/profile - 获取用户信息
{
  "success": true,
  "data": {
    "id": 123,
    "nickName": "用户昵称",
    "avatarUrl": "头像URL",
    "age": 25,
    "gender": "male",
    "height": 175,
    "weight": 70,
    "activityLevel": "moderate",
    "dailyCalorieGoal": 2000,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}

// PUT /api/users/profile - 更新用户信息
{
  "nickName": "新昵称",
  "age": 26,
  "weight": 68
}

// PUT /api/users/goals - 更新每日目标
{
  "dailyCalorieGoal": 1800,
  "dailyProteinGoal": 120,
  "dailyCarbGoal": 200,
  "dailyFatGoal": 60,
  "dailyWaterGoal": 2000
}
```

### 食物管理 (/api/food)
```javascript
// GET /api/food/search?query=苹果&page=1&limit=20 - 搜索食物
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "name": "苹果",
        "calories": 52,
        "protein": 0.3,
        "carbs": 14,
        "fat": 0.2,
        "fiber": 2.4,
        "sugar": 10.4,
        "category": "水果"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "totalPages": 3
    }
  }
}

// GET /api/food/barcode/:barcode - 条形码查询
{
  "success": true,
  "data": {
    "id": 123,
    "name": "可口可乐",
    "barcode": "1234567890123",
    "calories": 139,
    "servingSize": "330ml"
  }
}

// POST /api/food/entries - 添加食物记录
{
  "foodId": 1,
  "servingSize": 1.5,
  "mealType": "breakfast", // breakfast, lunch, dinner, snack
  "consumedAt": "2024-01-01T08:00:00.000Z"
}

// GET /api/food/entries?date=2024-01-01 - 获取食物记录
{
  "success": true,
  "data": [
    {
      "id": 1,
      "foodId": 1,
      "foodName": "苹果",
      "calories": 78, // 计算后的卡路里
      "protein": 0.45,
      "servingSize": 1.5,
      "mealType": "breakfast",
      "consumedAt": "2024-01-01T08:00:00.000Z"
    }
  ]
}

// DELETE /api/food/entries/:id - 删除食物记录
{
  "success": true,
  "message": "食物记录删除成功"
}
```

### 运动管理 (/api/exercise)
```javascript
// GET /api/exercise/types - 获取运动类型列表
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "跑步",
      "category": "有氧运动",
      "metValue": 8.0, // 代谢当量
      "caloriesPerMinute": 10 // 每分钟消耗卡路里（基于标准体重）
    }
  ]
}

// POST /api/exercise/entries - 添加运动记录
{
  "exerciseTypeId": 1,
  "duration": 30, // 分钟
  "intensity": "moderate", // low, moderate, high
  "exercisedAt": "2024-01-01T18:00:00.000Z"
}

// POST /api/exercise/calculate-calories - 计算运动消耗
{
  "exerciseTypeId": 1,
  "duration": 30,
  "weight": 70,
  "intensity": "moderate"
}

// 响应
{
  "success": true,
  "data": {
    "caloriesBurned": 300,
    "exerciseType": "跑步",
    "duration": 30
  }
}
```

### 水分追踪 (/api/water)
```javascript
// POST /api/water/entries - 添加饮水记录
{
  "amount": 250, // 毫升
  "drinkType": "water", // water, tea, coffee, juice
  "consumedAt": "2024-01-01T10:00:00.000Z"
}

// GET /api/water/entries?date=2024-01-01 - 获取饮水记录
{
  "success": true,
  "data": [
    {
      "id": 1,
      "amount": 250,
      "drinkType": "water",
      "consumedAt": "2024-01-01T10:00:00.000Z"
    }
  ]
}

// GET /api/water/progress?date=2024-01-01 - 获取饮水进度
{
  "success": true,
  "data": {
    "totalAmount": 1500,
    "goalAmount": 2000,
    "progress": 0.75,
    "remaining": 500
  }
}
```

### AI 服务 (/api/ai)
```javascript
// POST /api/ai/recognize-food - 食物图片识别
// Content-Type: multipart/form-data
// 字段: image (文件)

{
  "success": true,
  "data": {
    "recognizedFoods": [
      {
        "name": "苹果",
        "confidence": 0.95,
        "calories": 52,
        "protein": 0.3,
        "carbs": 14,
        "fat": 0.2,
        "estimatedWeight": 150 // 克
      }
    ],
    "imageUrl": "https://cos.example.com/path/to/image.jpg"
  }
}

// GET /api/ai/recommendations - 获取AI建议
{
  "success": true,
  "data": {
    "nutritionAdvice": "您今日蛋白质摄入不足，建议增加瘦肉或豆类食物",
    "exerciseAdvice": "建议进行30分钟中等强度有氧运动",
    "calorieBalance": -200, // 负数表示摄入不足
    "recommendations": [
      {
        "type": "food",
        "suggestion": "鸡胸肉",
        "reason": "补充蛋白质"
      }
    ]
  }
}
```

### 统计分析 (/api/stats)
```javascript
// GET /api/stats/daily?date=2024-01-01 - 每日统计
{
  "success": true,
  "data": {
    "date": "2024-01-01",
    "calories": {
      "consumed": 1800,
      "burned": 300,
      "net": 1500,
      "goal": 2000,
      "remaining": 500
    },
    "nutrition": {
      "protein": { "consumed": 80, "goal": 120 },
      "carbs": { "consumed": 200, "goal": 250 },
      "fat": { "consumed": 60, "goal": 70 }
    },
    "water": {
      "consumed": 1500,
      "goal": 2000
    },
    "exercise": {
      "duration": 30,
      "caloriesBurned": 300
    }
  }
}

// GET /api/stats/weekly?startDate=2024-01-01 - 周统计
{
  "success": true,
  "data": {
    "period": "2024-01-01 to 2024-01-07",
    "dailyStats": [
      {
        "date": "2024-01-01",
        "calories": { "consumed": 1800, "burned": 300 },
        "weight": 70.5
      }
    ],
    "averages": {
      "dailyCalories": 1850,
      "dailyExercise": 25,
      "weightChange": -0.3
    }
  }
}

// GET /api/stats/nutrition-trends?period=30 - 营养趋势
{
  "success": true,
  "data": {
    "period": "last_30_days",
    "trends": [
      {
        "date": "2024-01-01",
        "protein": 80,
        "carbs": 200,
        "fat": 60,
        "calories": 1800
      }
    ],
    "averages": {
      "protein": 85,
      "carbs": 210,
      "fat": 65
    }
  }
}
```

### 文件上传 (/api/upload)
```javascript
// POST /api/upload/image - 上传单张图片
// Content-Type: multipart/form-data
// 字段: image (文件)

{
  "success": true,
  "data": {
    "url": "https://cos.example.com/path/to/image.jpg",
    "thumbnailUrl": "https://cos.example.com/path/to/image.jpg?imageView2/1/w/200/h/200",
    "fileName": "1640995200000_123.jpg",
    "key": "calorie-tracker/food-images/user123/2021-12-31/1640995200000_123.jpg",
    "size": 1024000,
    "mimeType": "image/jpeg"
  }
}

// GET /api/upload/signature?fileName=food.jpg&fileType=image/jpeg - 获取上传签名
{
  "success": true,
  "data": {
    "uploadUrl": "https://cos.example.com/path?signature",
    "key": "calorie-tracker/food-images/user123/2021-12-31/1640995200000_123.jpg",
    "fileUrl": "https://cos.example.com/path/to/image.jpg"
  }
}

// DELETE /api/upload/image - 删除图片
{
  "key": "calorie-tracker/food-images/user123/2021-12-31/1640995200000_123.jpg"
}
```

## 错误处理规范

### HTTP 状态码使用
- `200` - 成功
- `201` - 创建成功
- `400` - 请求参数错误
- `401` - 未认证
- `403` - 权限不足
- `404` - 资源不存在
- `409` - 资源冲突
- `422` - 数据验证失败
- `429` - 请求频率限制
- `500` - 服务器内部错误

### 错误响应格式
```javascript
// 参数验证错误
{
  "success": false,
  "error": "参数验证失败",
  "details": {
    "field": "calories",
    "message": "卡路里必须是正数",
    "value": -10
  }
}

// 业务逻辑错误
{
  "success": false,
  "error": "食物记录不存在",
  "code": "FOOD_ENTRY_NOT_FOUND"
}

// 系统错误
{
  "success": false,
  "error": "服务器内部错误",
  "requestId": "req_123456789"
}
```

## 数据验证规范

### 请求参数验证
```javascript
const Joi = require('joi');

// 食物记录验证
const foodEntrySchema = Joi.object({
  foodId: Joi.number().integer().positive().required(),
  servingSize: Joi.number().positive().max(10).required(),
  mealType: Joi.string().valid('breakfast', 'lunch', 'dinner', 'snack').required(),
  consumedAt: Joi.date().iso().required()
});

// 用户信息验证
const userProfileSchema = Joi.object({
  nickName: Joi.string().min(1).max(50).optional(),
  age: Joi.number().integer().min(1).max(150).optional(),
  gender: Joi.string().valid('male', 'female', 'other').optional(),
  height: Joi.number().positive().max(300).optional(),
  weight: Joi.number().positive().max(500).optional(),
  activityLevel: Joi.string().valid('sedentary', 'light', 'moderate', 'active', 'very_active').optional()
});
```

## API 版本控制

### URL 版本控制
```javascript
// v1 API
/api/v1/food/entries

// v2 API (新版本)
/api/v2/food/entries

// 默认版本（当前稳定版本）
/api/food/entries
```

## 性能优化

### 分页查询
```javascript
// 标准分页参数
GET /api/food/entries?page=1&limit=20&sortBy=createdAt&sortOrder=desc

// 游标分页（大数据量）
GET /api/food/entries?cursor=eyJpZCI6MTIzfQ&limit=20
```

### 缓存策略
```javascript
// 响应头设置缓存
res.set({
  'Cache-Control': 'public, max-age=300', // 5分钟缓存
  'ETag': 'W/"123456789"'
});

// 条件请求支持
if (req.headers['if-none-match'] === etag) {
  return res.status(304).end();
}
```

## API 文档生成

### Swagger/OpenAPI 注释
```javascript
/**
 * @swagger
 * /api/food/entries:
 *   post:
 *     summary: 添加食物记录
 *     tags: [Food]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FoodEntry'
 *     responses:
 *       201:
 *         description: 食物记录创建成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
```