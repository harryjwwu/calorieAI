/**
 * 用户认证服务
 */

const { Storage, STORAGE_KEYS } = require('../utils/storage.js')
const { Request } = require('../utils/request.js')
const { showError, showSuccess } = require('../utils/util.js')
const User = require('../models/User.js')

class AuthService {
  /**
   * 微信登录
   */
  static async wxLogin() {
    try {
      // 获取微信登录code
      const loginRes = await new Promise((resolve, reject) => {
        wx.login({
          success: resolve,
          fail: reject
        })
      })

      if (!loginRes.code) {
        throw new Error('获取微信登录code失败')
      }

      // 获取用户信息
      const userInfoRes = await this.getUserProfile()
      
      // 调用后端登录API
      const response = await Request.post('/auth/wx-login', {
        code: loginRes.code,
        userInfo: {
          nickName: userInfoRes.nickName,
          avatarUrl: userInfoRes.avatarUrl
        }
      }, {
        showLoading: true,
        loadingText: '登录中...'
      })

      if (!response.success) {
        throw new Error(response.error || '登录失败')
      }

      const { token, user } = response
      
      // 保存token和用户信息到本地存储
      Storage.set('token', token)
      Storage.set(STORAGE_KEYS.USER_INFO, user)
      Storage.set(STORAGE_KEYS.LOGIN_STATUS, true)

      // 更新全局状态
      const app = getApp()
      app.globalData.userInfo = user
      app.globalData.isLoggedIn = true

      showSuccess('登录成功')
      return User.fromObject(user)

    } catch (error) {
      console.error('微信登录失败:', error)
      showError('登录失败，请重试')
      throw error
    }
  }

  /**
   * 获取用户信息
   */
  static async getUserProfile() {
    return new Promise((resolve, reject) => {
      wx.getUserProfile({
        desc: '用于完善用户资料',
        success: (res) => {
          resolve(res.userInfo)
        },
        fail: (error) => {
          console.error('获取用户信息失败:', error)
          reject(error)
        }
      })
    })
  }

  /**
   * 检查登录状态
   */
  static checkLoginStatus() {
    const isLoggedIn = Storage.get(STORAGE_KEYS.LOGIN_STATUS, false)
    const userInfo = Storage.get(STORAGE_KEYS.USER_INFO, null)

    if (isLoggedIn && userInfo) {
      // 更新全局状态
      const app = getApp()
      app.globalData.userInfo = userInfo
      app.globalData.isLoggedIn = true
      return true
    }

    return false
  }

  /**
   * 获取当前用户信息
   */
  static getCurrentUser() {
    const userInfo = Storage.get(STORAGE_KEYS.USER_INFO, null)
    return userInfo ? User.fromObject(userInfo) : null
  }

  /**
   * 更新用户信息
   */
  static async updateUserInfo(userData) {
    try {
      const currentUser = this.getCurrentUser()
      if (!currentUser) {
        throw new Error('用户未登录')
      }

      // 更新用户信息
      currentUser.update(userData)

      // 验证数据
      const validation = currentUser.validate()
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '))
      }

      // 保存到本地存储
      Storage.set(STORAGE_KEYS.USER_INFO, currentUser.toObject())

      // 更新全局状态
      const app = getApp()
      app.globalData.userInfo = currentUser.toObject()

      showSuccess('用户信息更新成功')
      return currentUser

    } catch (error) {
      console.error('更新用户信息失败:', error)
      showError(error.message || '更新失败，请重试')
      throw error
    }
  }

  /**
   * 退出登录
   */
  static logout() {
    try {
      // 清除本地存储
      Storage.remove(STORAGE_KEYS.USER_INFO)
      Storage.remove(STORAGE_KEYS.LOGIN_STATUS)

      // 更新全局状态
      const app = getApp()
      app.globalData.userInfo = null
      app.globalData.isLoggedIn = false

      showSuccess('已退出登录')
      
      // 跳转到登录页
      wx.reLaunch({
        url: '/pages/login/login'
      })

    } catch (error) {
      console.error('退出登录失败:', error)
      showError('退出登录失败')
    }
  }

  /**
   * 设置每日目标
   */
  static async setDailyGoals(calorieGoal, waterGoal) {
    try {
      const currentUser = this.getCurrentUser()
      if (!currentUser) {
        throw new Error('用户未登录')
      }

      // 更新目标
      await this.updateUserInfo({
        dailyCalorieGoal: calorieGoal,
        dailyWaterGoal: waterGoal
      })

      // 更新全局状态
      const app = getApp()
      app.globalData.dailyCalorieGoal = calorieGoal
      app.globalData.dailyWaterGoal = waterGoal

      return true

    } catch (error) {
      console.error('设置每日目标失败:', error)
      throw error
    }
  }

  /**
   * 获取每日目标
   */
  static getDailyGoals() {
    const currentUser = this.getCurrentUser()
    if (currentUser) {
      return {
        calorieGoal: currentUser.dailyCalorieGoal,
        waterGoal: currentUser.dailyWaterGoal
      }
    }

    // 返回默认值
    return {
      calorieGoal: 2000,
      waterGoal: 2000
    }
  }
}

module.exports = AuthService