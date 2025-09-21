// pages/food-search/food-search.js
const DataService = require('../../services/DataService.js')
const AuthService = require('../../services/AuthService.js')
const { Storage, STORAGE_KEYS } = require('../../utils/storage.js')
const { debounce, showError, showSuccess } = require('../../utils/util.js')

Page({
  data: {
    searchKeyword: '',
    searchResults: [],
    searchHistory: [],
    recentFoods: [],
    popularFoods: [],
    selectedFood: null,
    showFoodDetail: false,
    quantity: 100,
    selectedMealType: 'breakfast',
    mealTypes: [
      { value: 'breakfast', label: '早餐' },
      { value: 'lunch', label: '午餐' },
      { value: 'dinner', label: '晚餐' },
      { value: 'snack', label: '零食' }
    ],
    isSearching: false,
    showSearchResults: false
  },

  onLoad: function (options) {
    // 检查登录状态
    if (!AuthService.checkLoginStatus()) {
      wx.reLaunch({
        url: '/pages/login/login'
      })
      return
    }

    // 检查是否来自条形码扫描
    if (options.product) {
      try {
        const product = JSON.parse(decodeURIComponent(options.product))
        this.setData({
          selectedFood: product,
          showFoodDetail: true,
          quantity: 100
        })
      } catch (error) {
        console.error('解析商品信息失败:', error)
      }
    }

    this.loadInitialData()
  },

  /**
   * 加载初始数据
   */
  loadInitialData() {
    // 加载搜索历史
    const searchHistory = Storage.get(STORAGE_KEYS.SEARCH_HISTORY, [])
    
    // 加载最近食物
    const recentFoods = DataService.getRecentFoods(10)
    
    // 加载热门食物
    const popularFoods = this.getPopularFoods()

    this.setData({
      searchHistory: searchHistory.slice(0, 10),
      recentFoods,
      popularFoods
    })
  },

  /**
   * 获取热门食物
   */
  getPopularFoods() {
    return [
      {
        foodName: '白米饭',
        calories: 116,
        protein: 2.6,
        carbs: 25.9,
        fat: 0.3,
        unit: 'g'
      },
      {
        foodName: '鸡胸肉',
        calories: 165,
        protein: 31,
        carbs: 0,
        fat: 3.6,
        unit: 'g'
      },
      {
        foodName: '苹果',
        calories: 52,
        protein: 0.3,
        carbs: 13.8,
        fat: 0.2,
        unit: 'g'
      },
      {
        foodName: '香蕉',
        calories: 89,
        protein: 1.1,
        carbs: 22.8,
        fat: 0.3,
        unit: 'g'
      },
      {
        foodName: '鸡蛋',
        calories: 155,
        protein: 13,
        carbs: 1.1,
        fat: 11,
        unit: 'g'
      },
      {
        foodName: '牛奶',
        calories: 42,
        protein: 3.4,
        carbs: 5,
        fat: 1,
        unit: 'g'
      },
      {
        foodName: '西兰花',
        calories: 34,
        protein: 2.8,
        carbs: 7,
        fat: 0.4,
        unit: 'g'
      },
      {
        foodName: '三文鱼',
        calories: 208,
        protein: 20,
        carbs: 0,
        fat: 13,
        unit: 'g'
      }
    ]
  },

  /**
   * 搜索输入处理
   */
  onSearchInput: debounce(function(e) {
    const keyword = e.detail.value.trim()
    this.setData({ searchKeyword: keyword })
    
    if (keyword) {
      this.searchFood(keyword)
    } else {
      this.setData({ 
        showSearchResults: false,
        searchResults: []
      })
    }
  }, 300),

  /**
   * 搜索食物
   */
  async searchFood(keyword) {
    this.setData({ isSearching: true })

    try {
      // 模拟搜索API调用
      const results = await this.mockSearchAPI(keyword)
      
      this.setData({
        searchResults: results,
        showSearchResults: true,
        isSearching: false
      })

      // 保存搜索历史
      this.saveSearchHistory(keyword)

    } catch (error) {
      console.error('搜索失败:', error)
      this.setData({ isSearching: false })
      showError('搜索失败，请重试')
    }
  },

  /**
   * 模拟搜索API
   */
  async mockSearchAPI(keyword) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const allFoods = [
          ...this.data.popularFoods,
          {
            foodName: '瘦猪肉',
            calories: 143,
            protein: 20.3,
            carbs: 1.2,
            fat: 6.2,
            unit: 'g'
          },
          {
            foodName: '土豆',
            calories: 76,
            protein: 2,
            carbs: 17,
            fat: 0.1,
            unit: 'g'
          },
          {
            foodName: '胡萝卜',
            calories: 41,
            protein: 0.9,
            carbs: 9.6,
            fat: 0.2,
            unit: 'g'
          },
          {
            foodName: '番茄',
            calories: 18,
            protein: 0.9,
            carbs: 3.9,
            fat: 0.2,
            unit: 'g'
          }
        ]

        const results = allFoods.filter(food => 
          food.foodName.includes(keyword)
        )

        resolve(results)
      }, 500)
    })
  },

  /**
   * 保存搜索历史
   */
  saveSearchHistory(keyword) {
    let history = Storage.get(STORAGE_KEYS.SEARCH_HISTORY, [])
    
    // 移除重复项
    history = history.filter(item => item !== keyword)
    
    // 添加到开头
    history.unshift(keyword)
    
    // 限制数量
    history = history.slice(0, 20)
    
    Storage.set(STORAGE_KEYS.SEARCH_HISTORY, history)
    this.setData({ searchHistory: history.slice(0, 10) })
  },

  /**
   * 点击搜索历史
   */
  onHistoryTap(e) {
    const keyword = e.currentTarget.dataset.keyword
    this.setData({ searchKeyword: keyword })
    this.searchFood(keyword)
  },

  /**
   * 清除搜索历史
   */
  clearSearchHistory() {
    wx.showModal({
      title: '确认清除',
      content: '确定要清除所有搜索历史吗？',
      success: (res) => {
        if (res.confirm) {
          Storage.remove(STORAGE_KEYS.SEARCH_HISTORY)
          this.setData({ searchHistory: [] })
        }
      }
    })
  },

  /**
   * 选择食物
   */
  selectFood(e) {
    const food = e.currentTarget.dataset.food
    this.setData({
      selectedFood: food,
      showFoodDetail: true,
      quantity: 100
    })
  },

  /**
   * 关闭食物详情
   */
  closeFoodDetail() {
    this.setData({
      selectedFood: null,
      showFoodDetail: false
    })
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
   * 添加食物记录
   */
  async addFoodEntry() {
    if (!this.data.selectedFood) {
      showError('请选择食物')
      return
    }

    try {
      const currentUser = AuthService.getCurrentUser()
      if (!currentUser) {
        showError('用户未登录')
        return
      }

      const food = this.data.selectedFood
      const multiplier = this.data.quantity / 100

      const foodData = {
        userId: currentUser.id,
        foodName: food.foodName,
        quantity: this.data.quantity,
        unit: food.unit,
        calories: Math.round(food.calories * multiplier),
        protein: Math.round(food.protein * multiplier * 10) / 10,
        carbs: Math.round(food.carbs * multiplier * 10) / 10,
        fat: Math.round(food.fat * multiplier * 10) / 10,
        mealType: this.data.selectedMealType,
        recognitionMethod: 'manual'
      }

      await DataService.addFoodEntry(foodData)
      
      showSuccess('食物记录已添加')
      
      // 关闭详情页面
      this.closeFoodDetail()
      
      // 返回首页
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/home/home'
        })
      }, 1500)

    } catch (error) {
      console.error('添加食物记录失败:', error)
      showError('添加失败，请重试')
    }
  }
})