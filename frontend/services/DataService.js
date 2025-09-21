/**
 * 数据管理服务
 */

const { Storage, STORAGE_KEYS } = require('../utils/storage.js')
const { formatDate } = require('../utils/util.js')
const FoodEntry = require('../models/FoodEntry.js')
const ExerciseEntry = require('../models/ExerciseEntry.js')
const WaterEntry = require('../models/WaterEntry.js')

class DataService {
  /**
   * 添加食物记录
   */
  static async addFoodEntry(foodData) {
    try {
      const foodEntry = new FoodEntry(foodData)
      
      // 验证数据
      const validation = foodEntry.validate()
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '))
      }

      // 获取现有记录
      const existingEntries = Storage.get(STORAGE_KEYS.FOOD_ENTRIES, [])
      
      // 添加新记录
      existingEntries.push(foodEntry.toObject())
      
      // 保存到本地存储
      Storage.set(STORAGE_KEYS.FOOD_ENTRIES, existingEntries)

      // 更新最近使用的食物
      this.updateRecentFoods(foodEntry)

      return foodEntry

    } catch (error) {
      console.error('添加食物记录失败:', error)
      throw error
    }
  }

  /**
   * 添加运动记录
   */
  static async addExerciseEntry(exerciseData) {
    try {
      const exerciseEntry = new ExerciseEntry(exerciseData)
      
      // 验证数据
      const validation = exerciseEntry.validate()
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '))
      }

      // 获取现有记录
      const existingEntries = Storage.get(STORAGE_KEYS.EXERCISE_ENTRIES, [])
      
      // 添加新记录
      existingEntries.push(exerciseEntry.toObject())
      
      // 保存到本地存储
      Storage.set(STORAGE_KEYS.EXERCISE_ENTRIES, existingEntries)

      return exerciseEntry

    } catch (error) {
      console.error('添加运动记录失败:', error)
      throw error
    }
  }

  /**
   * 添加饮水记录
   */
  static async addWaterEntry(waterData) {
    try {
      const waterEntry = new WaterEntry(waterData)
      
      // 验证数据
      const validation = waterEntry.validate()
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '))
      }

      // 获取现有记录
      const existingEntries = Storage.get(STORAGE_KEYS.WATER_ENTRIES, [])
      
      // 添加新记录
      existingEntries.push(waterEntry.toObject())
      
      // 保存到本地存储
      Storage.set(STORAGE_KEYS.WATER_ENTRIES, existingEntries)

      return waterEntry

    } catch (error) {
      console.error('添加饮水记录失败:', error)
      throw error
    }
  }

  /**
   * 获取指定日期的食物记录
   */
  static getFoodEntriesByDate(date = new Date()) {
    const dateString = formatDate(date)
    const allEntries = Storage.get(STORAGE_KEYS.FOOD_ENTRIES, [])
    
    return allEntries
      .filter(entry => formatDate(new Date(entry.date)) === dateString)
      .map(entry => FoodEntry.fromObject(entry))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }

  /**
   * 获取指定日期的运动记录
   */
  static getExerciseEntriesByDate(date = new Date()) {
    const dateString = formatDate(date)
    const allEntries = Storage.get(STORAGE_KEYS.EXERCISE_ENTRIES, [])
    
    return allEntries
      .filter(entry => formatDate(new Date(entry.date)) === dateString)
      .map(entry => ExerciseEntry.fromObject(entry))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }

  /**
   * 获取指定日期的饮水记录
   */
  static getWaterEntriesByDate(date = new Date()) {
    const dateString = formatDate(date)
    const allEntries = Storage.get(STORAGE_KEYS.WATER_ENTRIES, [])
    
    return allEntries
      .filter(entry => formatDate(new Date(entry.date)) === dateString)
      .map(entry => WaterEntry.fromObject(entry))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }

  /**
   * 获取每日统计数据
   */
  static getDailyStats(date = new Date()) {
    const foodEntries = this.getFoodEntriesByDate(date)
    const exerciseEntries = this.getExerciseEntriesByDate(date)
    const waterEntries = this.getWaterEntriesByDate(date)

    // 计算食物摄入统计
    const foodStats = foodEntries.reduce((stats, entry) => {
      const nutrition = entry.getTotalNutrition()
      return {
        calories: stats.calories + nutrition.calories,
        protein: stats.protein + nutrition.protein,
        carbs: stats.carbs + nutrition.carbs,
        fat: stats.fat + nutrition.fat,
        fiber: stats.fiber + nutrition.fiber,
        sugar: stats.sugar + nutrition.sugar,
        sodium: stats.sodium + nutrition.sodium
      }
    }, {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
      sodium: 0
    })

    // 计算运动消耗统计
    const exerciseStats = exerciseEntries.reduce((stats, entry) => {
      return {
        caloriesBurned: stats.caloriesBurned + entry.caloriesBurned,
        totalDuration: stats.totalDuration + entry.duration,
        exerciseCount: stats.exerciseCount + 1
      }
    }, {
      caloriesBurned: 0,
      totalDuration: 0,
      exerciseCount: 0
    })

    // 计算饮水统计
    const waterStats = waterEntries.reduce((stats, entry) => {
      return {
        totalAmount: stats.totalAmount + entry.amount,
        entryCount: stats.entryCount + 1
      }
    }, {
      totalAmount: 0,
      entryCount: 0
    })

    // 计算净卡路里
    const netCalories = foodStats.calories - exerciseStats.caloriesBurned

    return {
      date: formatDate(date),
      food: {
        ...foodStats,
        entryCount: foodEntries.length
      },
      exercise: exerciseStats,
      water: waterStats,
      netCalories,
      entries: {
        food: foodEntries,
        exercise: exerciseEntries,
        water: waterEntries
      }
    }
  }

  /**
   * 获取指定时间范围的统计数据
   */
  static getStatsForPeriod(startDate, endDate) {
    const stats = []
    const currentDate = new Date(startDate)
    
    while (currentDate <= endDate) {
      stats.push(this.getDailyStats(new Date(currentDate)))
      currentDate.setDate(currentDate.getDate() + 1)
    }
    
    return stats
  }

  /**
   * 获取最近使用的食物
   */
  static getRecentFoods(limit = 10) {
    const recentFoods = Storage.get(STORAGE_KEYS.RECENT_FOODS, [])
    return recentFoods.slice(0, limit)
  }

  /**
   * 更新最近使用的食物
   */
  static updateRecentFoods(foodEntry) {
    const recentFoods = Storage.get(STORAGE_KEYS.RECENT_FOODS, [])
    
    // 移除重复的食物
    const filteredFoods = recentFoods.filter(food => 
      food.foodName !== foodEntry.foodName || food.brand !== foodEntry.brand
    )
    
    // 添加到开头
    filteredFoods.unshift({
      foodName: foodEntry.foodName,
      brand: foodEntry.brand,
      calories: foodEntry.calories,
      protein: foodEntry.protein,
      carbs: foodEntry.carbs,
      fat: foodEntry.fat,
      unit: foodEntry.unit,
      imageUrl: foodEntry.imageUrl
    })
    
    // 限制数量
    const limitedFoods = filteredFoods.slice(0, 20)
    
    Storage.set(STORAGE_KEYS.RECENT_FOODS, limitedFoods)
  }

  /**
   * 删除记录
   */
  static async deleteEntry(entryId, entryType) {
    try {
      let storageKey
      switch (entryType) {
        case 'food':
          storageKey = STORAGE_KEYS.FOOD_ENTRIES
          break
        case 'exercise':
          storageKey = STORAGE_KEYS.EXERCISE_ENTRIES
          break
        case 'water':
          storageKey = STORAGE_KEYS.WATER_ENTRIES
          break
        default:
          throw new Error('无效的记录类型')
      }

      const entries = Storage.get(storageKey, [])
      const filteredEntries = entries.filter(entry => entry.id !== entryId)
      
      Storage.set(storageKey, filteredEntries)
      
      return true

    } catch (error) {
      console.error('删除记录失败:', error)
      throw error
    }
  }

  /**
   * 清空所有数据
   */
  static clearAllData() {
    try {
      Storage.remove(STORAGE_KEYS.FOOD_ENTRIES)
      Storage.remove(STORAGE_KEYS.EXERCISE_ENTRIES)
      Storage.remove(STORAGE_KEYS.WATER_ENTRIES)
      Storage.remove(STORAGE_KEYS.RECENT_FOODS)
      Storage.remove(STORAGE_KEYS.SEARCH_HISTORY)
      
      return true

    } catch (error) {
      console.error('清空数据失败:', error)
      throw error
    }
  }
}

module.exports = DataService