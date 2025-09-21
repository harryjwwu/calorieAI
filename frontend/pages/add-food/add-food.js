// pages/add-food/add-food.js
Page({
  data: {
    
  },

  onLoad: function (options) {
    
  },

  /**
   * 拍照识别食物
   */
  takePhoto() {
    wx.navigateTo({
      url: '/pages/photo-recognition/photo-recognition'
    })
  },

  /**
   * 扫描条形码
   */
  scanBarcode() {
    wx.scanCode({
      scanType: ['barCode', 'qrCode'],
      success: (res) => {
        console.log('扫描结果:', res)
        this.handleBarcodeResult(res.result)
      },
      fail: (error) => {
        console.error('扫描失败:', error)
        wx.showToast({
          title: '扫描失败，请重试',
          icon: 'error'
        })
      }
    })
  },

  /**
   * 处理条形码扫描结果
   */
  async handleBarcodeResult(barcode) {
    wx.showLoading({
      title: '查询商品信息...'
    })

    try {
      // 模拟商品数据库查询
      const productInfo = await this.queryProductByBarcode(barcode)
      
      if (productInfo) {
        // 跳转到食物详情页面，传递商品信息
        wx.navigateTo({
          url: `/pages/food-search/food-search?product=${encodeURIComponent(JSON.stringify(productInfo))}`
        })
      } else {
        wx.hideLoading()
        wx.showModal({
          title: '未找到商品',
          content: '未找到该条形码对应的商品信息，是否手动添加？',
          success: (res) => {
            if (res.confirm) {
              this.searchFood()
            }
          }
        })
      }
    } catch (error) {
      wx.hideLoading()
      console.error('查询商品信息失败:', error)
      wx.showToast({
        title: '查询失败，请重试',
        icon: 'error'
      })
    }
  },

  /**
   * 根据条形码查询商品信息
   */
  async queryProductByBarcode(barcode) {
    return new Promise((resolve) => {
      // 模拟API调用延迟
      setTimeout(() => {
        // 模拟商品数据库
        const products = {
          '6901028089296': {
            foodName: '康师傅红烧牛肉面',
            brand: '康师傅',
            calories: 473,
            protein: 10.1,
            carbs: 58.9,
            fat: 21.2,
            unit: 'g',
            barcode: '6901028089296'
          },
          '6922255451234': {
            foodName: '蒙牛纯牛奶',
            brand: '蒙牛',
            calories: 54,
            protein: 3.0,
            carbs: 3.4,
            fat: 3.2,
            unit: 'g',
            barcode: '6922255451234'
          },
          '6901028300001': {
            foodName: '可口可乐',
            brand: '可口可乐',
            calories: 43,
            protein: 0,
            carbs: 10.6,
            fat: 0,
            unit: 'g',
            barcode: '6901028300001'
          }
        }

        wx.hideLoading()
        resolve(products[barcode] || null)
      }, 1000)
    })
  },

  /**
   * 手动搜索食物
   */
  searchFood() {
    wx.navigateTo({
      url: '/pages/food-search/food-search'
    })
  }
})