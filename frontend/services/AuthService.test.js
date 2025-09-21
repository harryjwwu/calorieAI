/**
 * 测试版本的认证服务 - 用于开发调试
 */

const { Storage, STORAGE_KEYS } = require('../utils/storage.js')
const { showError, showSuccess } = require('../utils/util.js')
const User = require('../models/User.js')

class AuthServiceTest {
  /**
   * 模拟微信登录 - 测试版本
   */
  static async wxLoginTest() {
    try {
      console.log('开始测试登录...')
      
      // 模拟用户信息
      const mockUser = {
        id: 1,
        nickName: '测试用户',
        avatarUrl: 'https://via.placeholder.com/100',
        openid: 'test_openid_123',
        age: 25,
        gender: 'male',
        height: 175,
        weight: 70,
        activityLevel: 'moderate',
        dailyCalorieGoal: 2000,
        dailyWaterGoal: 2000
      }
      
      // 模拟 token
      const mockToken = 'test_jwt_token_' + Date.now()
      
      // 保存到本地存储
      Storage.set('token', mockToken)
      Storage.set(STORAGE_KEYS.USER_INFO, mockUser)
      Storage.set(STORAGE_KEYS.LOGIN_STATUS, true)

      // 更新全局状态
      const app = getApp()
      if (app) {
        app.globalData.userInfo = mockUser
        app.globalData.isLoggedIn = true
      }

      showSuccess('测试登录成功')
      console.log('测试登录成功:', mockUser)
      
      return User.fromObject(mockUser)

    } catch (error) {
      console.error('测试登录失败:', error)
      showError('测试登录失败')
      throw error
    }
  }

  /**
   * 真实微信登录
   */
  static async wxLogin() {
    try {
      console.log('开始微信登录...')
      
      // 检查微信登录能力
      if (!wx.canIUse('login')) {
        throw new Error('当前微信版本不支持登录功能')
      }

      // 获取微信登录code
      const loginRes = await new Promise((resolve, reject) => {
        wx.login({
          success: (res) => {
            console.log('wx.login success:', res)
            resolve(res)
          },
          fail: (error) => {
            console.error('wx.login fail:', error)
            reject(error)
          }
        })
      })

      if (!loginRes.code) {
        throw new Error('获取微信登录code失败')
      }

      console.log('获取到微信code:', loginRes.code)

      // 在开发环境中，直接使用测试登录
      if (wx.getAccountInfoSync().miniProgram.envVersion === 'develop') {
        console.log('开发环境，使用测试登录')
        return await this.wxLoginTest()
      }

      // 获取用户信息
      const userInfoRes = await this.getUserProfile()
      console.log('获取到用户信息:', userInfoRes)
      
      // 调用后端登录API
      const { Request } = require('../utils/request.js')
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

      console.log('后端登录响应:', response)

      if (!response.success) {
        throw new Error(response.error || '登录失败')
      }

      const { token, user } = response.data || response
      
      // 保存token和用户信息到本地存储
      Storage.set('token', token)
      Storage.set(STORAGE_KEYS.USER_INFO, user)
      Storage.set(STORAGE_KEYS.LOGIN_STATUS, true)

      // 更新全局状态
      const app = getApp()
      if (app) {
        app.globalData.userInfo = user
        app.globalData.isLoggedIn = true
      }

      showSuccess('登录成功')
      return User.fromObject(user)

    } catch (error) {
      console.error('微信登录失败:', error)
      
      // 如果是网络错误，尝试测试登录
      if (error.errMsg && error.errMsg.includes('fail')) {
        console.log('网络错误，尝试测试登录')
        return await this.wxLoginTest()
      }
      
      showError('登录失败: ' + (error.message || '未知错误'))
      throw error
    }
  }

  /**
   * 获取用户信息
   */
  static async getUserProfile() {
    return new Promise((resolve, reject) => {
      // 检查是否支持 getUserProfile
      if (wx.canIUse('getUserProfile')) {
        wx.getUserProfile({
          desc: '用于完善用户资料',
          success: (res) => {
            console.log('getUserProfile success:', res)
            resolve(res.userInfo)
          },
          fail: (error) => {
            console.error('getUserProfile fail:', error)
            // 如果获取用户信息失败，使用默认信息
            resolve({
              nickName: '微信用户',
              avatarUrl: 'https://via.placeholder.com/100'
            })
          }
        })
      } else {
        // 旧版本微信，使用默认信息
        resolve({
          nickName: '微信用户',
          avatarUrl: 'https://via.placeholder.com/100'
        })
      }
    })
  }

  /**
   * 检查登录状态
   */
  static checkLoginStatus() {
    const isLoggedIn = Storage.get(STORAGE_KEYS.LOGIN_STATUS, false)
    const userInfo = Storage.get(STORAGE_KEYS.USER_INFO, null)

    console.log('检查登录状态:', { isLoggedIn, userInfo })

    if (isLoggedIn && userInfo) {
      // 更新全局状态
      const app = getApp()
      if (app) {
        app.globalData.userInfo = userInfo
        app.globalData.isLoggedIn = true
      }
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
   * 退出登录
   */
  static logout() {
    try {
      console.log('开始退出登录...')
      
      // 清除本地存储
      Storage.remove(STORAGE_KEYS.USER_INFO)
      Storage.remove(STORAGE_KEYS.LOGIN_STATUS)
      Storage.remove('token')

      // 更新全局状态
      const app = getApp()
      if (app) {
        app.globalData.userInfo = null
        app.globalData.isLoggedIn = false
      }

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
}

module.exports = AuthServiceTest