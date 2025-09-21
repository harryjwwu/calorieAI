/**
 * 网络请求工具类
 */

const { showError, showLoading, hideLoading } = require('./util.js')
const config = require('../config/config')

// API基础配置
const API_CONFIG = {
  BASE_URL: config.API_BASE_URL,
  TIMEOUT: config.REQUEST_TIMEOUT,
}

class Request {
  /**
   * 通用请求方法
   */
  static request(options) {
    const {
      url,
      method = 'GET',
      data = {},
      header = {},
      showLoading: loading = false,
      loadingText = '请求中...'
    } = options

    // 显示加载提示
    if (loading) {
      showLoading(loadingText)
    }

    return new Promise((resolve, reject) => {
      wx.request({
        url: url.startsWith('http') ? url : `${API_CONFIG.BASE_URL}${url}`,
        method,
        data,
        header: {
          'Content-Type': 'application/json',
          'Authorization': wx.getStorageSync(config.CACHE.TOKEN_KEY) ? `Bearer ${wx.getStorageSync(config.CACHE.TOKEN_KEY)}` : '',
          ...header
        },
        timeout: API_CONFIG.TIMEOUT,
        success: (res) => {
          if (loading) {
            hideLoading()
          }

          // 处理响应
          if (res.statusCode === 200) {
            resolve(res.data)
          } else {
            const error = new Error(`请求失败: ${res.statusCode}`)
            error.statusCode = res.statusCode
            error.data = res.data
            reject(error)
          }
        },
        fail: (error) => {
          if (loading) {
            hideLoading()
          }

          console.error('Request failed:', error)
          
          // 处理网络错误
          if (error.errMsg.includes('timeout')) {
            showError('请求超时，请检查网络连接')
          } else if (error.errMsg.includes('fail')) {
            showError('网络连接失败，请检查网络设置')
          } else {
            showError('请求失败，请稍后重试')
          }
          
          reject(error)
        }
      })
    })
  }

  /**
   * GET请求
   */
  static get(url, params = {}, options = {}) {
    // 构建查询字符串
    const queryString = Object.keys(params)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&')
    
    const fullUrl = queryString ? `${url}?${queryString}` : url

    return this.request({
      url: fullUrl,
      method: 'GET',
      ...options
    })
  }

  /**
   * POST请求
   */
  static post(url, data = {}, options = {}) {
    return this.request({
      url,
      method: 'POST',
      data,
      ...options
    })
  }

  /**
   * PUT请求
   */
  static put(url, data = {}, options = {}) {
    return this.request({
      url,
      method: 'PUT',
      data,
      ...options
    })
  }

  /**
   * DELETE请求
   */
  static delete(url, options = {}) {
    return this.request({
      url,
      method: 'DELETE',
      ...options
    })
  }

  /**
   * 上传文件
   */
  static uploadFile(filePath, options = {}) {
    const {
      url,
      name = 'file',
      formData = {},
      header = {},
      showLoading: loading = true,
      loadingText = '上传中...'
    } = options

    if (loading) {
      showLoading(loadingText)
    }

    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: url.startsWith('http') ? url : `${API_CONFIG.BASE_URL}${url}`,
        filePath,
        name,
        formData,
        header,
        success: (res) => {
          if (loading) {
            hideLoading()
          }

          try {
            const data = JSON.parse(res.data)
            resolve(data)
          } catch (error) {
            resolve(res.data)
          }
        },
        fail: (error) => {
          if (loading) {
            hideLoading()
          }

          console.error('Upload failed:', error)
          showError('上传失败，请稍后重试')
          reject(error)
        }
      })
    })
  }

  /**
   * 调用后端API进行食物识别
   */
  static async recognizeFood(imageBase64) {
    try {
      const response = await this.request({
        url: '/ai/recognize-food',
        method: 'POST',
        data: {
          imageBase64: imageBase64
        },
        header: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${wx.getStorageSync('token')}`
        },
        showLoading: true,
        loadingText: '识别中...'
      })

      return response
    } catch (error) {
      console.error('食物识别API错误:', error)
      throw error
    }
  }

  /**
   * 上传图片到后端
   */
  static async uploadImage(filePath) {
    try {
      const response = await this.uploadFile(filePath, {
        url: '/upload/image',
        name: 'image',
        header: {
          'Authorization': `Bearer ${wx.getStorageSync('token')}`
        },
        showLoading: true,
        loadingText: '上传中...'
      })

      return response
    } catch (error) {
      console.error('图片上传错误:', error)
      throw error
    }
  }
}

module.exports = {
  Request,
  API_CONFIG
}