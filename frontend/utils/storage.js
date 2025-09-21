/**
 * 本地存储工具类
 */

class Storage {
  /**
   * 设置存储数据
   */
  static set(key, data) {
    try {
      wx.setStorageSync(key, data)
      return true
    } catch (error) {
      console.error('Storage set error:', error)
      return false
    }
  }

  /**
   * 获取存储数据
   */
  static get(key, defaultValue = null) {
    try {
      const data = wx.getStorageSync(key)
      return data !== '' ? data : defaultValue
    } catch (error) {
      console.error('Storage get error:', error)
      return defaultValue
    }
  }

  /**
   * 删除存储数据
   */
  static remove(key) {
    try {
      wx.removeStorageSync(key)
      return true
    } catch (error) {
      console.error('Storage remove error:', error)
      return false
    }
  }

  /**
   * 清空所有存储数据
   */
  static clear() {
    try {
      wx.clearStorageSync()
      return true
    } catch (error) {
      console.error('Storage clear error:', error)
      return false
    }
  }

  /**
   * 获取存储信息
   */
  static getInfo() {
    try {
      return wx.getStorageInfoSync()
    } catch (error) {
      console.error('Storage getInfo error:', error)
      return null
    }
  }

  /**
   * 异步设置存储数据
   */
  static async setAsync(key, data) {
    return new Promise((resolve, reject) => {
      wx.setStorage({
        key,
        data,
        success: () => resolve(true),
        fail: (error) => {
          console.error('Storage setAsync error:', error)
          reject(error)
        }
      })
    })
  }

  /**
   * 异步获取存储数据
   */
  static async getAsync(key, defaultValue = null) {
    return new Promise((resolve) => {
      wx.getStorage({
        key,
        success: (res) => resolve(res.data),
        fail: () => resolve(defaultValue)
      })
    })
  }

  /**
   * 异步删除存储数据
   */
  static async removeAsync(key) {
    return new Promise((resolve, reject) => {
      wx.removeStorage({
        key,
        success: () => resolve(true),
        fail: (error) => {
          console.error('Storage removeAsync error:', error)
          reject(error)
        }
      })
    })
  }
}

// 存储键名常量
const STORAGE_KEYS = {
  USER_INFO: 'userInfo',
  LOGIN_STATUS: 'loginStatus',
  DAILY_CALORIE_GOAL: 'dailyCalorieGoal',
  DAILY_WATER_GOAL: 'dailyWaterGoal',
  FOOD_ENTRIES: 'foodEntries',
  EXERCISE_ENTRIES: 'exerciseEntries',
  WATER_ENTRIES: 'waterEntries',
  SEARCH_HISTORY: 'searchHistory',
  RECENT_FOODS: 'recentFoods',
  APP_SETTINGS: 'appSettings'
}

module.exports = {
  Storage,
  STORAGE_KEYS
}