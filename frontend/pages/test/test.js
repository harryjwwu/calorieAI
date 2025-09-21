// 测试页面
const { Request } = require('../../utils/request.js')
const config = require('../../config/config.js')

Page({
  data: {
    testResults: [],
    loading: false
  },

  onLoad() {
    console.log('测试页面加载')
    console.log('配置信息:', config)
  },

  // 测试API连接
  async testConnection() {
    this.setData({ loading: true })
    
    try {
      console.log('测试API连接...')
      
      // 测试健康检查接口
      const response = await Request.get('/health')
      
      this.addTestResult('API连接测试', '成功', response)
      
      wx.showToast({
        title: '连接成功',
        icon: 'success'
      })
    } catch (error) {
      console.error('API连接测试失败:', error)
      this.addTestResult('API连接测试', '失败', error.message)
      
      wx.showToast({
        title: '连接失败',
        icon: 'error'
      })
    } finally {
      this.setData({ loading: false })
    }
  },

  // 测试食物搜索
  async testFoodSearch() {
    this.setData({ loading: true })
    
    try {
      console.log('测试食物搜索...')
      
      const foods = await Request.get('/food/search', { 
        query: '苹果', 
        page: 1, 
        limit: 5 
      })
      
      this.addTestResult('食物搜索测试', '成功', `找到 ${foods.items ? foods.items.length : 0} 个结果`)
      
      wx.showToast({
        title: '搜索成功',
        icon: 'success'
      })
    } catch (error) {
      console.error('食物搜索测试失败:', error)
      this.addTestResult('食物搜索测试', '失败', error.message)
      
      wx.showToast({
        title: '搜索失败',
        icon: 'error'
      })
    } finally {
      this.setData({ loading: false })
    }
  },

  // 测试用户登录
  async testLogin() {
    this.setData({ loading: true })
    
    try {
      console.log('测试用户登录...')
      
      // 模拟微信登录
      const loginResult = await Request.post('/auth/wx-login', {
        code: 'test_code_' + Date.now(),
        userInfo: {
          nickName: '测试用户',
          avatarUrl: 'https://example.com/avatar.jpg'
        }
      })
      
      // 保存token
      if (loginResult.token) {
        wx.setStorageSync(config.CACHE.TOKEN_KEY, loginResult.token)
        wx.setStorageSync(config.CACHE.USER_INFO_KEY, loginResult.user)
      }
      
      this.addTestResult('用户登录测试', '成功', `用户ID: ${loginResult.user ? loginResult.user.id : 'N/A'}`)
      
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })
    } catch (error) {
      console.error('用户登录测试失败:', error)
      this.addTestResult('用户登录测试', '失败', error.message)
      
      wx.showToast({
        title: '登录失败',
        icon: 'error'
      })
    } finally {
      this.setData({ loading: false })
    }
  },

  // 测试图片上传
  async testImageUpload() {
    try {
      // 选择图片
      const res = await new Promise((resolve, reject) => {
        wx.chooseImage({
          count: 1,
          sizeType: ['compressed'],
          sourceType: ['album', 'camera'],
          success: resolve,
          fail: reject
        })
      })

      if (res.tempFilePaths && res.tempFilePaths.length > 0) {
        const filePath = res.tempFilePaths[0]
        
        console.log('测试图片上传...')
        
        const uploadResult = await Request.uploadImage(filePath)
        
        this.addTestResult('图片上传测试', '成功', `URL: ${uploadResult.url}`)
        
        wx.showToast({
          title: '上传成功',
          icon: 'success'
        })
      }
    } catch (error) {
      console.error('图片上传测试失败:', error)
      this.addTestResult('图片上传测试', '失败', error.message)
      
      wx.showToast({
        title: '上传失败',
        icon: 'error'
      })
    }
  },

  // 清除测试结果
  clearResults() {
    this.setData({
      testResults: []
    })
  },

  // 添加测试结果
  addTestResult(testName, status, details) {
    const result = {
      id: Date.now(),
      testName,
      status,
      details,
      timestamp: new Date().toLocaleString()
    }
    
    const results = [...this.data.testResults, result]
    this.setData({
      testResults: results
    })
  },

  // 查看本地存储
  checkStorage() {
    const token = wx.getStorageSync(config.CACHE.TOKEN_KEY)
    const userInfo = wx.getStorageSync(config.CACHE.USER_INFO_KEY)
    
    console.log('本地存储检查:')
    console.log('Token:', token)
    console.log('用户信息:', userInfo)
    
    wx.showModal({
      title: '本地存储',
      content: `Token: ${token ? '已存储' : '未存储'}\n用户信息: ${userInfo ? '已存储' : '未存储'}`,
      showCancel: false
    })
  },

  // 清除本地存储
  clearStorage() {
    wx.removeStorageSync(config.CACHE.TOKEN_KEY)
    wx.removeStorageSync(config.CACHE.USER_INFO_KEY)
    
    wx.showToast({
      title: '存储已清除',
      icon: 'success'
    })
  }
})