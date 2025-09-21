/**
 * 食物记录数据模型
 */

const { generateId, formatDate } = require('../utils/util.js')

class FoodEntry {
  constructor(data = {}) {
    this.id = data.id || generateId()
    this.userId = data.userId || ''
    this.foodName = data.foodName || ''
    this.brand = data.brand || ''
    this.quantity = data.quantity || 0
    this.unit = data.unit || 'g'
    this.calories = data.calories || 0 // 以克为单位
    this.protein = data.protein || 0 // g
    this.carbs = data.carbs || 0 // g
    this.fat = data.fat || 0 // g
    this.fiber = data.fiber || 0 // g
    this.sugar = data.sugar || 0 // g
    this.sodium = data.sodium || 0 // mg
    this.mealType = data.mealType || 'breakfast' // breakfast | lunch | dinner | snack
    this.imageUrl = data.imageUrl || ''
    this.recognitionMethod = data.recognitionMethod || 'manual' // photo | barcode | manual
    this.date = data.date || new Date()
    this.createdAt = data.createdAt || new Date()
  }

  /**
   * 验证食物记录数据
   */
  validate() {
    const errors = []

    if (!this.userId) {
      errors.push('用户ID不能为空')
    }

    if (!this.foodName) {
      errors.push('食物名称不能为空')
    }

    if (this.quantity <= 0) {
      errors.push('食物数量必须大于0')
    }

    if (this.calories < 0) {
      errors.push('卡路里不能为负数')
    }

    if (this.protein < 0) {
      errors.push('蛋白质含量不能为负数')
    }

    if (this.carbs < 0) {
      errors.push('碳水化合物含量不能为负数')
    }

    if (this.fat < 0) {
      errors.push('脂肪含量不能为负数')
    }

    const validMealTypes = ['breakfast', 'lunch', 'dinner', 'snack']
    if (!validMealTypes.includes(this.mealType)) {
      errors.push('无效的餐次类型')
    }

    const validRecognitionMethods = ['photo', 'barcode', 'manual']
    if (!validRecognitionMethods.includes(this.recognitionMethod)) {
      errors.push('无效的识别方式')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * 计算总营养成分（基于数量）
   */
  getTotalNutrition() {
    const multiplier = this.quantity / 100 // 假设营养信息是基于100g的
    
    return {
      calories: Math.round(this.calories * multiplier),
      protein: Math.round(this.protein * multiplier * 10) / 10,
      carbs: Math.round(this.carbs * multiplier * 10) / 10,
      fat: Math.round(this.fat * multiplier * 10) / 10,
      fiber: Math.round(this.fiber * multiplier * 10) / 10,
      sugar: Math.round(this.sugar * multiplier * 10) / 10,
      sodium: Math.round(this.sodium * multiplier)
    }
  }

  /**
   * 获取餐次类型的中文名称
   */
  getMealTypeName() {
    const mealTypeNames = {
      breakfast: '早餐',
      lunch: '午餐',
      dinner: '晚餐',
      snack: '零食'
    }
    return mealTypeNames[this.mealType] || '未知'
  }

  /**
   * 获取识别方式的中文名称
   */
  getRecognitionMethodName() {
    const methodNames = {
      photo: '拍照识别',
      barcode: '条形码扫描',
      manual: '手动添加'
    }
    return methodNames[this.recognitionMethod] || '未知'
  }

  /**
   * 获取格式化的日期
   */
  getFormattedDate() {
    return formatDate(this.date)
  }

  /**
   * 转换为普通对象
   */
  toObject() {
    return {
      id: this.id,
      userId: this.userId,
      foodName: this.foodName,
      brand: this.brand,
      quantity: this.quantity,
      unit: this.unit,
      calories: this.calories,
      protein: this.protein,
      carbs: this.carbs,
      fat: this.fat,
      fiber: this.fiber,
      sugar: this.sugar,
      sodium: this.sodium,
      mealType: this.mealType,
      imageUrl: this.imageUrl,
      recognitionMethod: this.recognitionMethod,
      date: this.date,
      createdAt: this.createdAt
    }
  }

  /**
   * 从对象创建食物记录实例
   */
  static fromObject(obj) {
    return new FoodEntry({
      ...obj,
      date: new Date(obj.date),
      createdAt: new Date(obj.createdAt)
    })
  }

  /**
   * 更新食物记录
   */
  update(data) {
    Object.keys(data).forEach(key => {
      if (this.hasOwnProperty(key) && key !== 'id' && key !== 'createdAt') {
        this[key] = data[key]
      }
    })
  }
}

module.exports = FoodEntry