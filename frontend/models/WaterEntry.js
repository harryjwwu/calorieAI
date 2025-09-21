/**
 * 饮水记录数据模型
 */

const { generateId, formatDate } = require('../utils/util.js')

class WaterEntry {
  constructor(data = {}) {
    this.id = data.id || generateId()
    this.userId = data.userId || ''
    this.amount = data.amount || 0 // ml
    this.date = data.date || new Date()
    this.createdAt = data.createdAt || new Date()
  }

  /**
   * 验证饮水记录数据
   */
  validate() {
    const errors = []

    if (!this.userId) {
      errors.push('用户ID不能为空')
    }

    if (this.amount <= 0) {
      errors.push('饮水量必须大于0')
    }

    if (this.amount > 5000) {
      errors.push('单次饮水量不能超过5000ml')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * 获取格式化的饮水量
   */
  getFormattedAmount() {
    if (this.amount >= 1000) {
      return `${(this.amount / 1000).toFixed(1)}L`
    }
    return `${this.amount}ml`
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
      amount: this.amount,
      date: this.date,
      createdAt: this.createdAt
    }
  }

  /**
   * 从对象创建饮水记录实例
   */
  static fromObject(obj) {
    return new WaterEntry({
      ...obj,
      date: new Date(obj.date),
      createdAt: new Date(obj.createdAt)
    })
  }

  /**
   * 更新饮水记录
   */
  update(data) {
    Object.keys(data).forEach(key => {
      if (this.hasOwnProperty(key) && key !== 'id' && key !== 'createdAt') {
        this[key] = data[key]
      }
    })
  }

  /**
   * 获取常用饮水量选项
   */
  static getCommonAmounts() {
    return [
      { label: '一杯水', value: 250 },
      { label: '一瓶水', value: 500 },
      { label: '大瓶水', value: 750 },
      { label: '一升水', value: 1000 }
    ]
  }

  /**
   * 计算每日饮水进度
   */
  static calculateDailyProgress(waterEntries, dailyGoal) {
    const totalAmount = waterEntries.reduce((sum, entry) => sum + entry.amount, 0)
    const progress = Math.min((totalAmount / dailyGoal) * 100, 100)
    
    return {
      totalAmount,
      dailyGoal,
      progress: Math.round(progress),
      remaining: Math.max(dailyGoal - totalAmount, 0),
      isGoalReached: totalAmount >= dailyGoal
    }
  }
}

module.exports = WaterEntry