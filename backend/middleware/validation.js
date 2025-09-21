const Joi = require('joi');

/**
 * 验证中间件生成器
 */
function validate(schema, property = 'body') {
  return (req, res, next) => {
    const { error } = schema.validate(req[property]);
    if (error) {
      return res.status(400).json({
        error: '参数验证失败',
        details: error.details.map(detail => detail.message)
      });
    }
    next();
  };
}

// 微信登录验证
const wxLoginSchema = Joi.object({
  code: Joi.string().required().messages({
    'string.empty': '微信登录code不能为空',
    'any.required': '微信登录code是必需的'
  }),
  userInfo: Joi.object({
    nickName: Joi.string().required().messages({
      'string.empty': '用户昵称不能为空',
      'any.required': '用户昵称是必需的'
    }),
    avatarUrl: Joi.string().uri().required().messages({
      'string.uri': '头像URL格式不正确',
      'any.required': '用户头像是必需的'
    })
  }).required()
});

// 用户信息更新验证
const userUpdateSchema = Joi.object({
  nickname: Joi.string().min(1).max(50).required().messages({
    'string.min': '昵称至少1个字符',
    'string.max': '昵称最多50个字符',
    'any.required': '昵称是必需的'
  }),
  gender: Joi.string().valid('male', 'female').allow(null).messages({
    'any.only': '性别只能是male或female'
  }),
  age: Joi.number().integer().min(1).max(150).allow(null).messages({
    'number.min': '年龄必须大于0',
    'number.max': '年龄不能超过150'
  }),
  weight: Joi.number().min(1).max(500).allow(null).messages({
    'number.min': '体重必须大于0',
    'number.max': '体重不能超过500kg'
  }),
  height: Joi.number().min(50).max(300).allow(null).messages({
    'number.min': '身高不能低于50cm',
    'number.max': '身高不能超过300cm'
  }),
  activityLevel: Joi.string().valid('low', 'moderate', 'high').allow(null).messages({
    'any.only': '活动水平只能是low、moderate或high'
  })
});

// 目标更新验证
const goalUpdateSchema = Joi.object({
  dailyCalorieGoal: Joi.number().integer().min(500).max(10000).required().messages({
    'number.min': '每日卡路里目标不能低于500g',
    'number.max': '每日卡路里目标不能超过10000g',
    'any.required': '每日卡路里目标是必需的'
  }),
  dailyWaterGoal: Joi.number().integer().min(500).max(10000).required().messages({
    'number.min': '每日饮水目标不能低于500ml',
    'number.max': '每日饮水目标不能超过10000ml',
    'any.required': '每日饮水目标是必需的'
  })
});

// 食物记录验证
const foodEntrySchema = Joi.object({
  foodName: Joi.string().min(1).max(200).required().messages({
    'string.min': '食物名称不能为空',
    'string.max': '食物名称最多200个字符',
    'any.required': '食物名称是必需的'
  }),
  brand: Joi.string().max(200).allow(null, ''),
  quantity: Joi.number().min(0.1).max(10000).required().messages({
    'number.min': '食物数量必须大于0.1',
    'number.max': '食物数量不能超过10000',
    'any.required': '食物数量是必需的'
  }),
  unit: Joi.string().max(20).default('g'),
  calories: Joi.number().min(0).max(100000).required().messages({
    'number.min': '卡路里不能为负数',
    'number.max': '卡路里不能超过100000',
    'any.required': '卡路里是必需的'
  }),
  protein: Joi.number().min(0).max(1000).default(0),
  carbs: Joi.number().min(0).max(1000).default(0),
  fat: Joi.number().min(0).max(1000).default(0),
  fiber: Joi.number().min(0).max(1000).default(0),
  sugar: Joi.number().min(0).max(1000).default(0),
  sodium: Joi.number().min(0).max(100000).default(0),
  mealType: Joi.string().valid('breakfast', 'lunch', 'dinner', 'snack').required().messages({
    'any.only': '餐次类型只能是breakfast、lunch、dinner或snack',
    'any.required': '餐次类型是必需的'
  }),
  imageUrl: Joi.string().uri().allow(null, ''),
  recognitionMethod: Joi.string().valid('photo', 'barcode', 'manual').default('manual'),
  foodDatabaseId: Joi.number().integer().allow(null),
  entryDate: Joi.date().iso().allow(null)
});

// 运动记录验证
const exerciseEntrySchema = Joi.object({
  exerciseName: Joi.string().min(1).max(200).required().messages({
    'string.min': '运动名称不能为空',
    'string.max': '运动名称最多200个字符',
    'any.required': '运动名称是必需的'
  }),
  duration: Joi.number().integer().min(1).max(1440).required().messages({
    'number.min': '运动时长至少1分钟',
    'number.max': '运动时长不能超过1440分钟',
    'any.required': '运动时长是必需的'
  }),
  caloriesBurned: Joi.number().min(0).max(10000).required().messages({
    'number.min': '消耗卡路里不能为负数',
    'number.max': '消耗卡路里不能超过10000',
    'any.required': '消耗卡路里是必需的'
  }),
  intensity: Joi.string().valid('low', 'moderate', 'high').default('moderate').messages({
    'any.only': '运动强度只能是low、moderate或high'
  }),
  entryDate: Joi.date().iso().allow(null)
});

// 饮水记录验证
const waterEntrySchema = Joi.object({
  amount: Joi.number().integer().min(1).max(5000).required().messages({
    'number.min': '饮水量至少1ml',
    'number.max': '单次饮水量不能超过5000ml',
    'any.required': '饮水量是必需的'
  }),
  entryDate: Joi.date().iso().allow(null)
});

// 食物搜索验证
const foodSearchSchema = Joi.object({
  keyword: Joi.string().min(1).max(100).required().messages({
    'string.min': '搜索关键词不能为空',
    'string.max': '搜索关键词最多100个字符',
    'any.required': '搜索关键词是必需的'
  }),
  limit: Joi.number().integer().min(1).max(100).default(20)
});

// 导出验证中间件
module.exports = {
  validateWxLogin: validate(wxLoginSchema),
  validateUserUpdate: validate(userUpdateSchema),
  validateGoalUpdate: validate(goalUpdateSchema),
  validateFoodEntry: validate(foodEntrySchema),
  validateExerciseEntry: validate(exerciseEntrySchema),
  validateWaterEntry: validate(waterEntrySchema),
  validateFoodSearch: validate(foodSearchSchema, 'query')
};