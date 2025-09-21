# 设计文档

## 项目概述

Cal AI微信小程序是一个基于AI的卡路里追踪应用，完全复制原Cal AI应用的UI/UX设计。该小程序使用Gemini API进行食物识别，支持拍照识别、条形码扫描、手动搜索等多种食物记录方式，并提供运动追踪、水分记录、进度监控和AI个性化建议等功能。

## 架构设计

### 整体架构

```mermaid
graph TB
    A[微信小程序前端] --> B[业务逻辑层]
    B --> C[数据存储层]
    B --> D[外部API层]
    
    D --> E[Gemini API]
    D --> F[食物数据库API]
    D --> G[微信API]
    
    C --> H[微信本地存储]
    C --> I[云存储/数据库]
    
    subgraph "前端页面"
        A1[登录页]
        A2[首页]
        A3[拍照识别页]
        A4[食物搜索页]
        A5[进度页面]
        A6[设置页面]
    end
```

### 技术栈

- **前端框架**: 微信小程序原生开发
- **UI组件**: WeUI + 自定义组件
- **状态管理**: 小程序全局状态 + 页面状态
- **数据存储**: 微信本地存储 + 云开发数据库
- **AI服务**: Google Gemini API
- **图像处理**: 微信小程序相机API + Canvas API

## 组件和接口设计

### 核心组件

#### 1. 用户认证组件 (AuthComponent)
```javascript
// 微信登录组件
class AuthComponent {
  // 微信授权登录
  async wxLogin()
  // 获取用户信息
  async getUserInfo()
  // 检查登录状态
  checkLoginStatus()
}
```

#### 2. 食物识别组件 (FoodRecognitionComponent)
```javascript
// 食物识别组件
class FoodRecognitionComponent {
  // 拍照识别
  async recognizeFromPhoto(imageData)
  // 条形码扫描
  async scanBarcode()
  // 调用Gemini API
  async callGeminiAPI(imageData)
  // 解析识别结果
  parseRecognitionResult(result)
}
```

#### 3. 食物搜索组件 (FoodSearchComponent)
```javascript
// 食物搜索组件
class FoodSearchComponent {
  // 搜索食物
  async searchFood(keyword)
  // 获取食物详情
  async getFoodDetails(foodId)
  // 获取热门食物分类
  async getPopularCategories()
}
```

#### 4. 数据追踪组件 (TrackingComponent)
```javascript
// 数据追踪组件
class TrackingComponent {
  // 添加食物记录
  async addFoodEntry(foodData)
  // 添加运动记录
  async addExerciseEntry(exerciseData)
  // 添加饮水记录
  async addWaterEntry(amount)
  // 获取每日统计
  async getDailyStats(date)
}
```

#### 5. AI建议组件 (AIAdviceComponent)
```javascript
// AI建议组件
class AIAdviceComponent {
  // 生成个性化建议
  async generateAdvice(userData)
  // 分析营养平衡
  analyzeNutritionBalance(dailyData)
  // 提供目标建议
  suggestGoalAdjustments(userStats)
}
```

### 数据模型

#### 用户模型 (User)
```javascript
{
  id: String,           // 用户唯一标识
  wxOpenId: String,     // 微信OpenID
  nickname: String,     // 用户昵称
  avatar: String,       // 头像URL
  dailyCalorieGoal: Number, // 每日卡路里目标(g)
  dailyWaterGoal: Number,   // 每日饮水目标(ml)
  weight: Number,       // 体重(kg)
  height: Number,       // 身高(cm)
  age: Number,          // 年龄
  gender: String,       // 性别
  activityLevel: String, // 活动水平
  createdAt: Date,      // 创建时间
  updatedAt: Date       // 更新时间
}
```

#### 食物记录模型 (FoodEntry)
```javascript
{
  id: String,           // 记录唯一标识
  userId: String,       // 用户ID
  foodName: String,     // 食物名称
  brand: String,        // 品牌(可选)
  quantity: Number,     // 数量
  unit: String,         // 单位(g, ml等)
  calories: Number,     // 卡路里(g)
  protein: Number,      // 蛋白质(g)
  carbs: Number,        // 碳水化合物(g)
  fat: Number,          // 脂肪(g)
  fiber: Number,        // 纤维(g)
  sugar: Number,        // 糖分(g)
  sodium: Number,       // 钠(mg)
  mealType: String,     // 餐次类型(早餐/午餐/晚餐/零食)
  imageUrl: String,     // 食物图片URL
  recognitionMethod: String, // 识别方式(photo/barcode/manual)
  date: Date,           // 记录日期
  createdAt: Date       // 创建时间
}
```

#### 运动记录模型 (ExerciseEntry)
```javascript
{
  id: String,           // 记录唯一标识
  userId: String,       // 用户ID
  exerciseName: String, // 运动名称
  duration: Number,     // 持续时间(分钟)
  caloriesBurned: Number, // 消耗卡路里(g)
  intensity: String,    // 强度(低/中/高)
  date: Date,           // 记录日期
  createdAt: Date       // 创建时间
}
```

#### 饮水记录模型 (WaterEntry)
```javascript
{
  id: String,           // 记录唯一标识
  userId: String,       // 用户ID
  amount: Number,       // 饮水量(ml)
  date: Date,           // 记录日期
  createdAt: Date       // 创建时间
}
```

### API接口设计

#### 1. 用户认证接口
```javascript
// POST /api/auth/login
// 微信登录
{
  code: String,         // 微信登录code
  userInfo: Object      // 用户信息
}

// GET /api/auth/profile
// 获取用户资料

// PUT /api/auth/profile
// 更新用户资料
```

#### 2. 食物识别接口
```javascript
// POST /api/food/recognize
// 图片识别食物
{
  image: String,        // base64图片数据
  method: String        // 识别方式
}

// POST /api/food/barcode
// 条形码识别
{
  barcode: String       // 条形码数据
}
```

#### 3. 食物数据接口
```javascript
// GET /api/food/search?q={keyword}
// 搜索食物

// GET /api/food/{id}
// 获取食物详情

// GET /api/food/categories
// 获取食物分类
```

#### 4. 记录管理接口
```javascript
// POST /api/entries/food
// 添加食物记录

// POST /api/entries/exercise
// 添加运动记录

// POST /api/entries/water
// 添加饮水记录

// GET /api/entries/daily?date={date}
// 获取每日记录

// GET /api/entries/stats?period={period}
// 获取统计数据
```

## 用户界面设计

### 页面结构

#### 1. 登录页面 (Login Page)
- 微信登录按钮
- 应用介绍和功能说明
- 隐私政策和用户协议链接

#### 2. 首页 (Home Page)
- 每日卡路里进度环形图
- 今日摄入/消耗卡路里显示
- 营养成分分布图(蛋白质/碳水/脂肪)
- 快速添加按钮(+)
- 最近食物记录列表
- 底部导航栏

#### 3. 添加食物页面 (Add Food Page)
- 拍照识别按钮
- 条形码扫描按钮
- 手动搜索按钮
- 最近使用食物列表

#### 4. 拍照识别页面 (Photo Recognition Page)
- 相机取景器
- 拍照按钮
- 识别结果显示
- 食物信息编辑界面
- 分量调整滑块

#### 5. 食物搜索页面 (Food Search Page)
- 搜索输入框
- 热门分类标签
- 搜索结果列表
- 食物详情弹窗

#### 6. 进度页面 (Progress Page)
- 每日/每周/每月统计图表
- 体重变化趋势
- 营养目标达成情况
- AI个性化建议卡片

#### 7. 运动记录页面 (Exercise Page)
- 常见运动类型列表
- 运动时长输入
- 卡路里消耗计算
- 运动历史记录

#### 8. 水分追踪页面 (Water Tracking Page)
- 每日饮水进度条
- 快速添加按钮(250ml, 500ml等)
- 自定义水量输入
- 饮水提醒设置

#### 9. 设置页面 (Settings Page)
- 个人信息设置
- 每日目标设置
- 通知设置
- 数据导出
- 关于我们

### UI设计原则

#### 1. 视觉设计
- 完全复制Cal AI原应用的视觉风格
- 使用相同的颜色方案、字体和图标
- 保持一致的间距和布局比例
- 支持深色模式

#### 2. 交互设计
- 复制原应用的交互流程和手势
- 保持相同的页面转场动画
- 使用相同的反馈机制和提示方式

#### 3. 响应式设计
- 适配不同尺寸的手机屏幕
- 优化触摸操作体验
- 考虑微信小程序的特殊约束

## 错误处理

### 错误类型和处理策略

#### 1. 网络错误
- 显示友好的错误提示
- 提供重试机制
- 离线模式支持(基本功能)

#### 2. API错误
- Gemini API调用失败: 降级到手动搜索
- 食物数据库错误: 使用本地缓存数据
- 认证失败: 引导用户重新登录

#### 3. 用户输入错误
- 表单验证和实时提示
- 图片格式/大小限制提示
- 数据范围验证

#### 4. 系统错误
- 崩溃恢复机制
- 错误日志收集
- 用户反馈渠道

## 性能优化

### 1. 图片处理优化
- 图片压缩和格式优化
- 懒加载和缓存策略
- CDN加速

### 2. API调用优化
- 请求缓存和去重
- 批量请求合并
- 超时和重试机制

### 3. 数据存储优化
- 本地数据缓存策略
- 数据同步机制
- 存储空间管理

### 4. 小程序性能优化
- 代码分包和按需加载
- 页面预加载
- 内存管理

## 测试策略

### 1. 单元测试
- 核心业务逻辑测试
- 数据模型验证
- API接口测试

### 2. 集成测试
- 页面流程测试
- API集成测试
- 第三方服务集成测试

### 3. 用户体验测试
- 真机测试
- 不同网络环境测试
- 边界情况测试

### 4. 性能测试
- 加载速度测试
- 内存使用测试
- 电池消耗测试