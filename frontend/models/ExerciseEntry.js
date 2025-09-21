/**
 * 运动记录数据模型
 */

const { generateId, formatDate } = require('../utils/util.js')

class ExerciseEntry {
  constructor(data = {}) {
    this.id = data.id || generateId()
    this.userId = data.userId || ''
    this.exerciseName = data.exerciseName || ''
    this.duration = data.duration || 0 // 分钟
    this.caloriesBurned = data.caloriesBurned || 0 // 以克为单位
    this.intensity = data.intensity || 'moderate' // low | moderate | high
    this.date = data.date || new Date()
    this.createdAt = data.createdAt || new Date()
  }

  /**
   * 验证运动记录数据
   */
  validate() {
    const errors = []

    if (!this.userId) {
      errors.push('用户ID不能为空')
    }

    if (!this.exerciseName) {
      errors.push('运动名称不能为空')
    }

    if (this.duration <= 0) {
      errors.push('运动时长必须大于0')
    }

    if (this.caloriesBurned < 0) {
      errors.push('消耗卡路里不能为负数')
    }

    const validIntensities = ['low', 'moderate', 'high']
    if (!validIntensities.includes(this.intensity)) {
      errors.push('无效的运动强度')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * 获取运动强度的中文名称
   */
  getIntensityName() {
    const intensityNames = {
      low: '低强度',
      moderate: '中等强度',
      high: '高强度'
    }
    return intensityNames[this.intensity] || '未知'
  }

  /**
   * 计算每分钟消耗的卡路里
   */
  getCaloriesPerMinute() {
    if (this.duration === 0) return 0
    return Math.round((this.caloriesBurned / this.duration) * 10) / 10
  }

  /**
   * 获取格式化的日期
   */
  getFormattedDate() {
    return formatDate(this.date)
  }

  /**
   * 获取格式化的时长
   */
  getFormattedDuration() {
    if (this.duration < 60) {
      return `${this.duration}分钟`
    } else {
      const hours = Math.floor(this.duration / 60)
      const minutes = this.duration % 60
      return minutes > 0 ? `${hours}小时${minutes}分钟` : `${hours}小时`
    }
  }

  /**
   * 转换为普通对象
   */
  toObject() {
    return {
      id: this.id,
      userId: this.userId,
      exerciseName: this.exerciseName,
      duration: this.duration,
      caloriesBurned: this.caloriesBurned,
      intensity: this.intensity,
      date: this.date,
      createdAt: this.createdAt
    }
  }

  /**
   * 从对象创建运动记录实例
   */
  static fromObject(obj) {
    return new ExerciseEntry({
      ...obj,
      date: new Date(obj.date),
      createdAt: new Date(obj.createdAt)
    })
  }

  /**
   * 更新运动记录
   */
  update(data) {
    Object.keys(data).forEach(key => {
      if (this.hasOwnProperty(key) && key !== 'id' && key !== 'createdAt') {
        this[key] = data[key]
      }
    })
  }

  /**
   * 根据运动类型和用户信息计算消耗的卡路里
   */
  static calculateCaloriesBurned(exerciseName, duration, weight, intensity = 'moderate') {
    // MET值表 (代谢当量)
    const metValues = {
      // 有氧运动
      '跑步': { low: 6, moderate: 8, high: 12 },
      '快走': { low: 3, moderate: 4, high: 5 },
      '游泳': { low: 4, moderate: 6, high: 10 },
      '骑自行车': { low: 4, moderate: 6, high: 8 },
      '跳绳': { low: 8, moderate: 10, high: 12 },
      
      // 力量训练
      '举重': { low: 3, moderate: 5, high: 6 },
      '俯卧撑': { low: 3, moderate: 4, high: 5 },
      '仰卧起坐': { low: 3, moderate: 4, high: 5 },
      
      // 球类运动
      '篮球': { low: 6, moderate: 8, high: 10 },
      '足球': { low: 7, moderate: 9, high: 11 },
      '网球': { low: 5, moderate: 7, high: 9 },
      '羽毛球': { low: 4, moderate: 6, high: 8 },
      
      // 其他运动
      '瑜伽': { low: 2, moderate: 3, high: 4 },
      '太极': { low: 2, moderate: 3, high: 4 },
      '舞蹈': { low: 3, moderate: 5, high: 7 }
    }

    const met = metValues[exerciseName]?.[intensity] || 4 // 默认MET值
    
    // 卡路里消耗公式: MET × 体重(kg) × 时间(小时)
    const hours = duration / 60
    const caloriesKcal = met * weight * hours
    
    // 转换为克单位 (1 kcal ≈ 4.184 kJ, 这里简化为直接使用数值)
    return Math.round(caloriesKcal)
  }
}

module.exports = ExerciseEntry