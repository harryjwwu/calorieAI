// pages/progress/progress.js
const DataService = require('../../services/DataService.js')
const AuthService = require('../../services/AuthService.js')
const { formatDate, formatCalories, formatNutrition } = require('../../utils/util.js')

Page({
  data: {
    currentPeriod: 'week', // week, month
    periodOptions: [
      { value: 'week', label: '本周' },
      { value: 'month', label: '本月' }
    ],
    currentPeriodLabel: '本周',
    statsData: null,
    chartData: [],
    nutritionTrends: null,
    currentUser: null,
    selectedDate: '',
    showDatePicker: false,
    calorieGoal: 2000,
    waterGoal: 2000
  },

  onLoad: function (options) {
    // 检查登录状态
    if (!AuthService.checkLoginStatus()) {
      wx.reLaunch({
        url: '/pages/login/login'
      })
      return
    }

    const currentUser = AuthService.getCurrentUser()
    const goals = AuthService.getDailyGoals()
    
    this.setData({ 
      currentUser,
      calorieGoal: goals.calorieGoal,
      waterGoal: goals.waterGoal,
      selectedDate: formatDate(new Date())
    })
    
    this.loadProgressData()
  },

  onShow: function () {
    // 页面显示时刷新数据
    this.loadProgressData()
  },

  /**
   * 加载进度数据
   */
  loadProgressData() {
    if (this.data.currentPeriod === 'week') {
      this.loadWeeklyData()
    } else {
      this.loadMonthlyData()
    }
  },

  /**
   * 加载周数据
   */
  loadWeeklyData() {
    const today = new Date()
    const startDate = new Date(today)
    startDate.setDate(today.getDate() - 6) // 最近7天

    const weeklyStats = DataService.getStatsForPeriod(startDate, today)
    const chartData = this.processChartData(weeklyStats)
    const nutritionTrends = this.calculateNutritionTrends(weeklyStats)
    
    // 计算周汇总
    const totalCalories = weeklyStats.reduce((sum, day) => sum + day.food.calories, 0)
    const totalExercise = weeklyStats.reduce((sum, day) => sum + day.exercise.caloriesBurned, 0)
    const totalWater = weeklyStats.reduce((sum, day) => sum + day.water.totalAmount, 0)
    const avgCalories = Math.round(totalCalories / 7)
    const avgWater = Math.round(totalWater / 7)

    const statsData = {
      period: '本周',
      totalCalories,
      totalExercise,
      totalWater,
      avgCalories,
      avgWater,
      daysCount: 7,
      goalAchievementRate: this.calculateGoalAchievementRate(weeklyStats)
    }

    this.setData({
      statsData,
      chartData,
      nutritionTrends
    })
  },

  /**
   * 加载月数据
   */
  loadMonthlyData() {
    const today = new Date()
    const startDate = new Date(today.getFullYear(), today.getMonth(), 1) // 本月第一天

    const monthlyStats = DataService.getStatsForPeriod(startDate, today)
    const chartData = this.processChartData(monthlyStats.slice(-7)) // 只显示最近7天的图表
    const nutritionTrends = this.calculateNutritionTrends(monthlyStats)
    
    // 计算月汇总
    const totalCalories = monthlyStats.reduce((sum, day) => sum + day.food.calories, 0)
    const totalExercise = monthlyStats.reduce((sum, day) => sum + day.exercise.caloriesBurned, 0)
    const totalWater = monthlyStats.reduce((sum, day) => sum + day.water.totalAmount, 0)
    const daysCount = monthlyStats.length
    const avgCalories = Math.round(totalCalories / daysCount)
    const avgWater = Math.round(totalWater / daysCount)

    const statsData = {
      period: '本月',
      totalCalories,
      totalExercise,
      totalWater,
      avgCalories,
      avgWater,
      daysCount,
      goalAchievementRate: this.calculateGoalAchievementRate(monthlyStats)
    }

    this.setData({
      statsData,
      chartData,
      nutritionTrends
    })
  },

  /**
   * 处理图表数据
   */
  processChartData(statsArray) {
    const maxCalories = Math.max(...statsArray.map(day => day.food.calories), this.data.calorieGoal)
    
    return statsArray.map(day => {
      const date = new Date(day.date)
      return {
        date: day.date,
        dayName: this.getDayName(date),
        calories: day.food.calories,
        exercise: day.exercise.caloriesBurned,
        water: day.water.totalAmount,
        netCalories: day.netCalories,
        calorieProgress: Math.round((day.food.calories / this.data.calorieGoal) * 100),
        waterProgress: Math.round((day.water.totalAmount / this.data.waterGoal) * 100),
        chartHeight: Math.round((day.food.calories / maxCalories) * 100)
      }
    })
  },

  /**
   * 计算营养趋势
   */
  calculateNutritionTrends(statsArray) {
    if (statsArray.length === 0) return null

    const totalDays = statsArray.length
    const totals = statsArray.reduce((acc, day) => ({
      calories: acc.calories + day.food.calories,
      protein: acc.protein + day.food.protein,
      carbs: acc.carbs + day.food.carbs,
      fat: acc.fat + day.food.fat,
      water: acc.water + day.water.totalAmount
    }), { calories: 0, protein: 0, carbs: 0, fat: 0, water: 0 })

    return {
      avgCalories: Math.round(totals.calories / totalDays),
      avgProtein: Math.round(totals.protein / totalDays * 10) / 10,
      avgCarbs: Math.round(totals.carbs / totalDays * 10) / 10,
      avgFat: Math.round(totals.fat / totalDays * 10) / 10,
      avgWater: Math.round(totals.water / totalDays),
      proteinPercentage: Math.round((totals.protein * 4 / totals.calories) * 100),
      carbsPercentage: Math.round((totals.carbs * 4 / totals.calories) * 100),
      fatPercentage: Math.round((totals.fat * 9 / totals.calories) * 100)
    }
  },

  /**
   * 计算目标达成率
   */
  calculateGoalAchievementRate(statsArray) {
    if (statsArray.length === 0) return 0

    const achievedDays = statsArray.filter(day => 
      day.food.calories >= this.data.calorieGoal * 0.8 && 
      day.food.calories <= this.data.calorieGoal * 1.2
    ).length

    return Math.round((achievedDays / statsArray.length) * 100)
  },

  /**
   * 获取星期名称
   */
  getDayName(date) {
    const days = ['日', '一', '二', '三', '四', '五', '六']
    return days[date.getDay()]
  },

  /**
   * 切换时间周期
   */
  onPeriodChange(e) {
    const selectedOption = this.data.periodOptions[e.detail.value]
    this.setData({ 
      currentPeriod: selectedOption.value,
      currentPeriodLabel: selectedOption.label
    })
    this.loadProgressData()
  },

  /**
   * 显示日期选择器
   */
  showDatePicker() {
    this.setData({ showDatePicker: true })
  },

  /**
   * 日期选择
   */
  onDateChange(e) {
    this.setData({ 
      selectedDate: e.detail.value,
      showDatePicker: false
    })
    this.loadDayDetail(e.detail.value)
  },

  /**
   * 加载某日详情
   */
  loadDayDetail(dateString) {
    const date = new Date(dateString)
    const dayStats = DataService.getDailyStats(date)
    
    wx.navigateTo({
      url: `/pages/day-detail/day-detail?date=${dateString}&stats=${encodeURIComponent(JSON.stringify(dayStats))}`
    })
  },

  /**
   * 跳转到水分追踪
   */
  navigateToWater() {
    wx.navigateTo({
      url: '/pages/water-tracking/water-tracking'
    })
  },

  /**
   * 跳转到运动页面
   */
  navigateToExercise() {
    wx.switchTab({
      url: '/pages/exercise/exercise'
    })
  }
})