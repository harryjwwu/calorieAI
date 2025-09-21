// pages/exercise/exercise.js
const DataService = require('../../services/DataService.js')
const AuthService = require('../../services/AuthService.js')
const ExerciseEntry = require('../../models/ExerciseEntry.js')
const { showError, showSuccess, formatDate } = require('../../utils/util.js')

Page({
  data: {
    exerciseTypes: [
      { name: '跑步', icon: '/images/running-icon.png', category: 'cardio' },
      { name: '快走', icon: '/images/walking-icon.png', category: 'cardio' },
      { name: '游泳', icon: '/images/swimming-icon.png', category: 'cardio' },
      { name: '骑自行车', icon: '/images/cycling-icon.png', category: 'cardio' },
      { name: '跳绳', icon: '/images/rope-icon.png', category: 'cardio' },
      { name: '举重', icon: '/images/weight-icon.png', category: 'strength' },
      { name: '俯卧撑', icon: '/images/pushup-icon.png', category: 'strength' },
      { name: '仰卧起坐', icon: '/images/situp-icon.png', category: 'strength' },
      { name: '篮球', icon: '/images/basketball-icon.png', category: 'sports' },
      { name: '足球', icon: '/images/football-icon.png', category: 'sports' },
      { name: '网球', icon: '/images/tennis-icon.png', category: 'sports' },
      { name: '羽毛球', icon: '/images/badminton-icon.png', category: 'sports' },
      { name: '瑜伽', icon: '/images/yoga-icon.png', category: 'flexibility' },
      { name: '太极', icon: '/images/taichi-icon.png', category: 'flexibility' }
    ],
    selectedExercise: null,
    duration: 30,
    intensity: 'moderate',
    intensityOptions: [
      { value: 'low', label: '低强度' },
      { value: 'moderate', label: '中等强度' },
      { value: 'high', label: '高强度' }
    ],
    showAddForm: false,
    todayExercises: [],
    totalCaloriesBurned: 0,
    totalDuration: 0,
    currentUser: null,
    currentIntensityLabel: '中等强度'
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
    
    // 设置初始强度标签
    const initialIntensity = this.data.intensityOptions.find(item => item.value === this.data.intensity)
    
    this.setData({ 
      currentUser,
      currentIntensityLabel: initialIntensity ? initialIntensity.label : '中等强度'
    })
    this.loadTodayExercises()
  },

  onShow: function () {
    // 页面显示时刷新数据
    this.loadTodayExercises()
  },

  /**
   * 加载今日运动记录
   */
  loadTodayExercises() {
    const todayExercises = DataService.getExerciseEntriesByDate()
    const totalCaloriesBurned = todayExercises.reduce((sum, exercise) => sum + exercise.caloriesBurned, 0)
    const totalDuration = todayExercises.reduce((sum, exercise) => sum + exercise.duration, 0)

    this.setData({
      todayExercises,
      totalCaloriesBurned,
      totalDuration
    })
  },

  /**
   * 选择运动类型
   */
  selectExercise(e) {
    const exercise = e.currentTarget.dataset.exercise
    this.setData({
      selectedExercise: exercise,
      showAddForm: true
    })
  },

  /**
   * 关闭添加表单
   */
  closeAddForm() {
    this.setData({
      selectedExercise: null,
      showAddForm: false,
      duration: 30,
      intensity: 'moderate'
    })
  },

  /**
   * 时长输入
   */
  onDurationInput(e) {
    const duration = parseInt(e.detail.value) || 0
    this.setData({ duration })
  },

  /**
   * 强度选择
   */
  onIntensityChange(e) {
    const selectedOption = this.data.intensityOptions[e.detail.value]
    this.setData({ 
      intensity: selectedOption.value,
      currentIntensityLabel: selectedOption.label
    })
  },

  /**
   * 计算预估消耗卡路里
   */
  calculateEstimatedCalories() {
    if (!this.data.selectedExercise || !this.data.currentUser) {
      return 0
    }

    const calories = ExerciseEntry.calculateCaloriesBurned(
      this.data.selectedExercise.name,
      this.data.duration,
      this.data.currentUser.weight || 70, // 默认70kg
      this.data.intensity
    )

    return calories
  },

  /**
   * 添加运动记录
   */
  async addExerciseEntry() {
    if (!this.data.selectedExercise) {
      showError('请选择运动类型')
      return
    }

    if (this.data.duration <= 0) {
      showError('请输入有效的运动时长')
      return
    }

    try {
      const currentUser = AuthService.getCurrentUser()
      if (!currentUser) {
        showError('用户未登录')
        return
      }

      const caloriesBurned = this.calculateEstimatedCalories()

      const exerciseData = {
        userId: currentUser.id,
        exerciseName: this.data.selectedExercise.name,
        duration: this.data.duration,
        caloriesBurned,
        intensity: this.data.intensity
      }

      await DataService.addExerciseEntry(exerciseData)
      
      showSuccess('运动记录已添加')
      
      // 关闭表单并刷新数据
      this.closeAddForm()
      this.loadTodayExercises()

    } catch (error) {
      console.error('添加运动记录失败:', error)
      showError('添加失败，请重试')
    }
  },

  /**
   * 删除运动记录
   */
  async deleteExercise(e) {
    const exerciseId = e.currentTarget.dataset.id
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条运动记录吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await DataService.deleteEntry(exerciseId, 'exercise')
            showSuccess('删除成功')
            this.loadTodayExercises()
          } catch (error) {
            console.error('删除运动记录失败:', error)
            showError('删除失败，请重试')
          }
        }
      }
    })
  },

  /**
   * 格式化时长显示
   */
  formatDuration(duration) {
    if (duration < 60) {
      return `${duration}分钟`
    } else {
      const hours = Math.floor(duration / 60)
      const minutes = duration % 60
      return minutes > 0 ? `${hours}小时${minutes}分钟` : `${hours}小时`
    }
  }
})