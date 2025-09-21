/**
 * 用户数据模型
 */

const { generateId } = require('../utils/util.js')

class User {
  constructor(data = {}) {
    this.id = data.id || generateId()
    this.wxOpenId = data.wxOpenId || ''
    this.nickname = data.nickname || ''
    this.avatar = data.avatar || ''
    this.dailyCalorieGoal = data.dailyCalorieGoal || 2000 // 默认2000g
    this.dailyWaterGoal = data.dailyWaterGoal || 2000 // 默认2000ml
    this.weight = data.weight || 0 // kg
    this.height = data.height || 0 // cm
    this.age = data.age || 0
    this.gender = data.gender || '' // 'male' | 'female'
    this.activityLevel = data.activityLevel || 'moderate' // 'low' | 'moderate' | 'high'
    this.createdAt = data.createdAt || new Date()
    this.updatedAt = data.updatedAt || new Date()
  }

  /**
   * 验证用户数据
   */
  validate() {
    const errors = []

    if (!this.nickname) {
      errors.push('用户昵称不能为空')
    }

    if (this.dailyCalorieGoal <= 0) {
      errors.push('每日卡路里目标必须大于0')
    }

    if (this.dailyWaterGoal <= 0) {
      errors.push('每日饮水目标必须大于0')
    }

    if (this.weight < 0) {
      errors.push('体重不能为负数')
    }

    if (this.height < 0) {
      errors.push('身高不能为负数')
    }

    if (this.age < 0) {
      errors.push('年龄不能为负数')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * 计算BMI
   */
  calculateBMI() {
    if (this.weight <= 0 || this.height <= 0) {
      return 0
    }
    const heightInMeters = this.height / 100
    return Math.round((this.weight / (heightInMeters * heightInMeters)) * 10) / 10
  }

  /**
   * 计算基础代谢率 (BMR)
   */
  calculateBMR() {
    if (this.weight <= 0 || this.height <= 0 || this.age <= 0) {
      return 0
    }

    if (this.gender === 'male') {
      return Math.round(88.362 + (13.397 * this.weight) + (4.799 * this.height) - (5.677 * this.age))
    } else if (this.gender === 'female') {
      return Math.round(447.593 + (9.247 * this.weight) + (3.098 * this.height) - (4.330 * this.age))
    }

    return 0
  }

  /**
   * 计算每日推荐卡路里摄入量
   */
  calculateRecommendedCalories() {
    const bmr = this.calculateBMR()
    if (bmr === 0) return 2000 // 默认值

    let multiplier = 1.2 // 久坐
    switch (this.activityLevel) {
      case 'low':
        multiplier = 1.2
        break
      case 'moderate':
        multiplier = 1.55
        break
      case 'high':
        multiplier = 1.9
        break
    }

    return Math.round(bmr * multiplier)
  }

  /**
   * 转换为普通对象
   */
  toObject() {
    return {
      id: this.id,
      wxOpenId: this.wxOpenId,
      nickname: this.nickname,
      avatar: this.avatar,
      dailyCalorieGoal: this.dailyCalorieGoal,
      dailyWaterGoal: this.dailyWaterGoal,
      weight: this.weight,
      height: this.height,
      age: this.age,
      gender: this.gender,
      activityLevel: this.activityLevel,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    }
  }

  /**
   * 从对象创建用户实例
   */
  static fromObject(obj) {
    return new User(obj)
  }

  /**
   * 更新用户信息
   */
  update(data) {
    Object.keys(data).forEach(key => {
      if (this.hasOwnProperty(key) && key !== 'id' && key !== 'createdAt') {
        this[key] = data[key]
      }
    })
    this.updatedAt = new Date()
  }
}

module.exports = User