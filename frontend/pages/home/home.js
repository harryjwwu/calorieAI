// pages/home/home.js
const AuthService = require('../../services/AuthService.js')
const DataService = require('../../services/DataService.js')
const AIRecommendationService = require('../../services/AIRecommendationService.js')
const { formatCalories, formatNutrition } = require('../../utils/util.js')

Page({
  data: {
    userInfo: null,
    dailyStats: null,
    calorieProgress: 0,
    waterProgress: 0,
    recentFoods: [],
    aiRecommendations: [],
    isLoading: true
  },

  onLoad: function (options) {
    this.checkLoginStatus()
  },

  onShow: function () {
    if (this.data.userInfo) {
      this.loadDailyData()
    }
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    if (!AuthService.checkLoginStatus()) {
      wx.reLaunch({
        url: '/pages/login/login'
      })
      return
    }

    const userInfo = AuthService.getCurrentUser()
    this.setData({ userInfo: userInfo.toObject() })
    this.loadDailyData()
  },

  /**
   * 加载每日数据
   */
  async loadDailyData() {
    try {
      this.setData({ isLoading: true })

      // 获取今日统计数据
      const dailyStats = DataService.getDailyStats()
      
      // 获取用户目标
      const goals = AuthService.getDailyGoals()
      
      // 计算进度
      const calorieProgress = Math.min((dailyStats.food.calories / goals.calorieGoal) * 100, 100)
      const waterProgress = Math.min((dailyStats.water.totalAmount / goals.waterGoal) * 100, 100)
      
      // 获取最近食物
      const recentFoods = DataService.getRecentFoods(5)
      
      // 获取AI建议
      const aiRecommendations = AIRecommendationService.generateRecommendations()

      this.setData({
        dailyStats,
        calorieProgress: Math.round(calorieProgress),
        waterProgress: Math.round(waterProgress),
        recentFoods,
        aiRecommendations,
        isLoading: false
      })

    } catch (error) {
      console.error('加载每日数据失败:', error)
      this.setData({ isLoading: false })
    }
  },

  /**
   * 跳转到添加食物页面
   */
  navigateToAddFood() {
    wx.navigateTo({
      url: '/pages/add-food/add-food'
    })
  },

  /**
   * 跳转到进度页面
   */
  navigateToProgress() {
    wx.switchTab({
      url: '/pages/progress/progress'
    })
  },

  /**
   * 快速添加水分
   */
  async quickAddWater(e) {
    const amount = e.currentTarget.dataset.amount
    
    try {
      await DataService.addWaterEntry({
        userId: this.data.userInfo.id,
        amount: parseInt(amount)
      })
      
      // 重新加载数据
      this.loadDailyData()
      
      wx.showToast({
        title: `已添加${amount}ml水分`,
        icon: 'success'
      })

    } catch (error) {
      console.error('添加水分失败:', error)
      wx.showToast({
        title: '添加失败',
        icon: 'error'
      })
    }
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.loadDailyData().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  /**
   * 格式化卡路里显示
   */
  formatCalories(calories) {
    return formatCalories(calories)
  },

  /**
   * 格式化营养成分显示
   */
  formatNutrition(value, unit = 'g') {
    return formatNutrition(value, unit)
  },

  /**
   * 处理AI建议点击
   */
  handleRecommendationTap(e) {
    const recommendation = e.currentTarget.dataset.recommendation
    
    // 标记为已读
    AIRecommendationService.markRecommendationAsRead(recommendation.id)
    
    // 根据建议类型执行相应操作
    switch (recommendation.actionType) {
      case 'navigate':
        wx.navigateTo({
          url: recommendation.actionData.url
        })
        break
      case 'food_suggestion':
        this.showFoodSuggestions(recommendation)
        break
      case 'exercise_suggestion':
        this.showExerciseSuggestions(recommendation)
        break
      case 'quick_action':
        this.handleQuickAction(recommendation.actionData)
        break
      case 'goal_adjustment':
        this.showGoalAdjustment(recommendation)
        break
      default:
        // 显示详细信息
        wx.showModal({
          title: recommendation.title,
          content: recommendation.content,
          showCancel: false
        })
    }
  },

  /**
   * 显示食物建议
   */
  showFoodSuggestions(recommendation) {
    const foods = recommendation.actionData.foods
    wx.showActionSheet({
      itemList: foods.map(food => `推荐：${food}`),
      success: (res) => {
        // 跳转到食物搜索页面，预填选中的食物
        const selectedFood = foods[res.tapIndex]
        wx.navigateTo({
          url: `/pages/food-search/food-search?keyword=${encodeURIComponent(selectedFood)}`
        })
      }
    })
  },

  /**
   * 显示运动建议
   */
  showExerciseSuggestions(recommendation) {
    const exercises = recommendation.actionData.exercises
    wx.showActionSheet({
      itemList: exercises.map(exercise => `推荐：${exercise}`),
      success: (res) => {
        // 跳转到运动页面
        wx.switchTab({
          url: '/pages/exercise/exercise'
        })
      }
    })
  },

  /**
   * 处理快速操作
   */
  async handleQuickAction(actionData) {
    if (actionData.action === 'add_water') {
      await this.quickAddWater({ currentTarget: { dataset: { amount: actionData.amount } } })
    }
  },

  /**
   * 显示目标调整建议
   */
  showGoalAdjustment(recommendation) {
    const { type, suggested, current } = recommendation.actionData
    const unit = type === 'calorie' ? 'g' : 'ml'
    
    wx.showModal({
      title: '目标调整建议',
      content: `建议将${type === 'calorie' ? '卡路里' : '饮水'}目标从${current}${unit}调整为${suggested}${unit}`,
      confirmText: '调整',
      cancelText: '保持',
      success: async (res) => {
        if (res.confirm) {
          try {
            if (type === 'calorie') {
              await AuthService.setDailyGoals(suggested, this.data.userInfo.dailyWaterGoal)
            } else {
              await AuthService.setDailyGoals(this.data.userInfo.dailyCalorieGoal, suggested)
            }
            wx.showToast({
              title: '目标已调整',
              icon: 'success'
            })
            this.loadDailyData()
          } catch (error) {
            wx.showToast({
              title: '调整失败',
              icon: 'error'
            })
          }
        }
      }
    })
  }
})