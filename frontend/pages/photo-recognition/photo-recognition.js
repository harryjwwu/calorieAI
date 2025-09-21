// pages/photo-recognition/photo-recognition.js
const { Request } = require('../../utils/request.js')
const DataService = require('../../services/DataService.js')
const AuthService = require('../../services/AuthService.js')
const { showLoading, hideLoading, showError, showSuccess } = require('../../utils/util.js')

Page({
  data: {
    imagePath: '',
    isRecognizing: false,
    recognitionResult: null,
    showResult: false,
    selectedMealType: 'breakfast',
    quantity: 100,
    mealTypes: [
      { value: 'breakfast', label: '早餐' },
      { value: 'lunch', label: '午餐' },
      { value: 'dinner', label: '晚餐' },
      { value: 'snack', label: '零食' }
    ]
  },

  onLoad: function (options) {
    // 检查登录状态
    if (!AuthService.checkLoginStatus()) {
      wx.reLaunch({
        url: '/pages/login/login'
      })
      return
    }
  },

  /**
   * 拍照
   */
  takePhoto() {
    const that = this
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['camera'],
      camera: 'back',
      success: (res) => {
        const imagePath = res.tempFiles[0].tempFilePath
        that.setData({
          imagePath,
          showResult: false,
          recognitionResult: null
        })
      },
      fail: (error) => {
        console.error('拍照失败:', error)
        showError('拍照失败，请重试')
      }
    })
  },

  /**
   * 从相册选择
   */
  chooseFromAlbum() {
    const that = this
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album'],
      success: (res) => {
        const imagePath = res.tempFiles[0].tempFilePath
        that.setData({
          imagePath,
          showResult: false,
          recognitionResult: null
        })
      },
      fail: (error) => {
        console.error('选择图片失败:', error)
        showError('选择图片失败，请重试')
      }
    })
  },

  /**
   * 重新拍照
   */
  retakePhoto() {
    this.setData({
      imagePath: '',
      showResult: false,
      recognitionResult: null
    })
  },

  /**
   * 识别食物
   */
  async recognizeFood() {
    if (!this.data.imagePath) {
      showError('请先拍照或选择图片')
      return
    }

    this.setData({ isRecognizing: true })
    showLoading('AI识别中...')

    try {
      // 将图片转换为base64
      const base64 = await this.imageToBase64(this.data.imagePath)

      // 调用Gemini API识别食物
      const response = await Request.recognizeFood(base64)

      // 解析识别结果
      const result = this.parseRecognitionResult(response)

      this.setData({
        recognitionResult: result,
        showResult: true,
        quantity: result.quantity || 100
      })

      hideLoading()
      showSuccess('识别成功！')

    } catch (error) {
      console.error('食物识别失败:', error)
      hideLoading()
      showError('识别失败，请重试或手动添加')

      // 提供降级选项
      wx.showModal({
        title: '识别失败',
        content: '是否转到手动搜索添加食物？',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/food-search/food-search'
            })
          }
        }
      })
    } finally {
      this.setData({ isRecognizing: false })
    }
  },

  /**
   * 图片转base64
   */
  imageToBase64(imagePath) {
    return new Promise((resolve, reject) => {
      wx.getFileSystemManager().readFile({
        filePath: imagePath,
        encoding: 'base64',
        success: (res) => {
          resolve(res.data)
        },
        fail: reject
      })
    })
  },

  /**
   * 解析识别结果
   */
  parseRecognitionResult(response) {
    try {
      // 从Gemini API响应中提取文本
      const text = response.candidates[0].content.parts[0].text

      // 尝试解析JSON格式的结果
      let result
      try {
        result = JSON.parse(text)
      } catch (e) {
        // 如果不是JSON格式，尝试从文本中提取信息
        result = this.extractInfoFromText(text)
      }

      return {
        foodName: result.食物名称 || result.name || '未知食物',
        quantity: parseInt(result.重量 || result.weight || 100),
        calories: parseInt(result.卡路里 || result.calories || 0),
        protein: parseFloat(result.蛋白质 || result.protein || 0),
        carbs: parseFloat(result.碳水化合物 || result.carbs || 0),
        fat: parseFloat(result.脂肪 || result.fat || 0),
        confidence: 0.8 // 默认置信度
      }
    } catch (error) {
      console.error('解析识别结果失败:', error)
      throw new Error('识别结果解析失败')
    }
  },

  /**
   * 从文本中提取信息
   */
  extractInfoFromText(text) {
    const result = {}

    // 使用正则表达式提取信息
    const patterns = {
      食物名称: /(?:食物名称|名称)[：:]\s*([^\n,，]+)/,
      重量: /(?:重量|估计重量)[：:]\s*(\d+)/,
      卡路里: /(?:卡路里|热量)[：:]\s*(\d+)/,
      蛋白质: /(?:蛋白质)[：:]\s*([\d.]+)/,
      碳水化合物: /(?:碳水化合物|碳水)[：:]\s*([\d.]+)/,
      脂肪: /(?:脂肪)[：:]\s*([\d.]+)/
    }

    for (const [key, pattern] of Object.entries(patterns)) {
      const match = text.match(pattern)
      if (match) {
        result[key] = match[1].trim()
      }
    }

    return result
  },

  /**
   * 调整数量
   */
  onQuantityChange(e) {
    const quantity = parseInt(e.detail.value) || 100
    this.setData({ quantity })
  },

  /**
   * 选择餐次
   */
  onMealTypeChange(e) {
    const selectedMealType = this.data.mealTypes[e.detail.value].value
    this.setData({ selectedMealType })
  },

  /**
   * 保存食物记录
   */
  async saveFoodEntry() {
    if (!this.data.recognitionResult) {
      showError('没有识别结果')
      return
    }

    try {
      const currentUser = AuthService.getCurrentUser()
      if (!currentUser) {
        showError('用户未登录')
        return
      }

      const result = this.data.recognitionResult
      const multiplier = this.data.quantity / 100 // 基于100g计算

      const foodData = {
        userId: currentUser.id,
        foodName: result.foodName,
        quantity: this.data.quantity,
        unit: 'g',
        calories: Math.round(result.calories * multiplier),
        protein: Math.round(result.protein * multiplier * 10) / 10,
        carbs: Math.round(result.carbs * multiplier * 10) / 10,
        fat: Math.round(result.fat * multiplier * 10) / 10,
        mealType: this.data.selectedMealType,
        imageUrl: this.data.imagePath,
        recognitionMethod: 'photo'
      }

      await DataService.addFoodEntry(foodData)

      showSuccess('食物记录已保存')

      // 返回首页
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/home/home'
        })
      }, 1500)

    } catch (error) {
      console.error('保存食物记录失败:', error)
      showError('保存失败，请重试')
    }
  },

  /**
   * 手动搜索
   */
  searchManually() {
    wx.navigateTo({
      url: '/pages/food-search/food-search'
    })
  }
})