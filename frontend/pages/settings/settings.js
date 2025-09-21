// pages/settings/settings.js
const AuthService = require('../../services/AuthService.js')
const DataService = require('../../services/DataService.js')
const { showError, showSuccess } = require('../../utils/util.js')

Page({
  data: {
    userInfo: null,
    tempUserInfo: {},
    isEditing: false,
    genderOptions: [
      { value: 'male', label: '男' },
      { value: 'female', label: '女' }
    ],
    activityLevelOptions: [
      { value: 'low', label: '久坐少动' },
      { value: 'moderate', label: '轻度活跃' },
      { value: 'high', label: '中度活跃' }
    ],
    showGoalSetting: false,
    tempCalorieGoal: 2000,
    tempWaterGoal: 2000
  },

  onLoad: function (options) {
    // 检查登录状态
    if (!AuthService.checkLoginStatus()) {
      wx.reLaunch({
        url: '/pages/login/login'
      })
      return
    }

    this.loadUserInfo()
  },

  onShow: function () {
    // 页面显示时刷新用户信息
    this.loadUserInfo()
  },

  /**
   * 加载用户信息
   */
  loadUserInfo() {
    const userInfo = AuthService.getCurrentUser()
    if (userInfo) {
      this.setData({
        userInfo: userInfo.toObject(),
        tempUserInfo: userInfo.toObject(),
        tempCalorieGoal: userInfo.dailyCalorieGoal,
        tempWaterGoal: userInfo.dailyWaterGoal
      })
    }
  },

  /**
   * 开始编辑个人信息
   */
  startEditing() {
    this.setData({ 
      isEditing: true,
      tempUserInfo: { ...this.data.userInfo }
    })
  },

  /**
   * 取消编辑
   */
  cancelEditing() {
    this.setData({ 
      isEditing: false,
      tempUserInfo: { ...this.data.userInfo }
    })
  },

  /**
   * 保存个人信息
   */
  async saveUserInfo() {
    try {
      // 验证输入
      const { tempUserInfo } = this.data
      
      if (!tempUserInfo.nickname) {
        showError('请输入昵称')
        return
      }

      if (tempUserInfo.weight <= 0 || tempUserInfo.weight > 500) {
        showError('请输入有效的体重(1-500kg)')
        return
      }

      if (tempUserInfo.height <= 0 || tempUserInfo.height > 300) {
        showError('请输入有效的身高(1-300cm)')
        return
      }

      if (tempUserInfo.age <= 0 || tempUserInfo.age > 150) {
        showError('请输入有效的年龄(1-150岁)')
        return
      }

      // 更新用户信息
      await AuthService.updateUserInfo(tempUserInfo)
      
      this.setData({ 
        isEditing: false,
        userInfo: { ...tempUserInfo }
      })
      
      showSuccess('个人信息已更新')

    } catch (error) {
      console.error('保存用户信息失败:', error)
      showError('保存失败，请重试')
    }
  },

  /**
   * 输入处理
   */
  onNicknameInput(e) {
    this.setData({
      'tempUserInfo.nickname': e.detail.value
    })
  },

  onWeightInput(e) {
    this.setData({
      'tempUserInfo.weight': parseFloat(e.detail.value) || 0
    })
  },

  onHeightInput(e) {
    this.setData({
      'tempUserInfo.height': parseFloat(e.detail.value) || 0
    })
  },

  onAgeInput(e) {
    this.setData({
      'tempUserInfo.age': parseInt(e.detail.value) || 0
    })
  },

  /**
   * 性别选择
   */
  onGenderChange(e) {
    const gender = this.data.genderOptions[e.detail.value].value
    this.setData({
      'tempUserInfo.gender': gender
    })
  },

  /**
   * 活动水平选择
   */
  onActivityLevelChange(e) {
    const activityLevel = this.data.activityLevelOptions[e.detail.value].value
    this.setData({
      'tempUserInfo.activityLevel': activityLevel
    })
  },

  /**
   * 显示目标设置
   */
  showGoalSetting() {
    this.setData({ showGoalSetting: true })
  },

  /**
   * 隐藏目标设置
   */
  hideGoalSetting() {
    this.setData({ 
      showGoalSetting: false,
      tempCalorieGoal: this.data.userInfo.dailyCalorieGoal,
      tempWaterGoal: this.data.userInfo.dailyWaterGoal
    })
  },

  /**
   * 目标输入处理
   */
  onCalorieGoalInput(e) {
    this.setData({
      tempCalorieGoal: parseInt(e.detail.value) || 2000
    })
  },

  onWaterGoalInput(e) {
    this.setData({
      tempWaterGoal: parseInt(e.detail.value) || 2000
    })
  },

  /**
   * 保存目标设置
   */
  async saveGoals() {
    try {
      const { tempCalorieGoal, tempWaterGoal } = this.data

      if (tempCalorieGoal <= 0 || tempCalorieGoal > 10000) {
        showError('请输入有效的卡路里目标(1-10000g)')
        return
      }

      if (tempWaterGoal <= 0 || tempWaterGoal > 10000) {
        showError('请输入有效的饮水目标(1-10000ml)')
        return
      }

      await AuthService.setDailyGoals(tempCalorieGoal, tempWaterGoal)
      
      this.setData({ 
        showGoalSetting: false,
        'userInfo.dailyCalorieGoal': tempCalorieGoal,
        'userInfo.dailyWaterGoal': tempWaterGoal
      })
      
      showSuccess('目标已更新')

    } catch (error) {
      console.error('保存目标失败:', error)
      showError('保存失败，请重试')
    }
  },

  /**
   * 清除所有数据
   */
  clearAllData() {
    wx.showModal({
      title: '确认清除',
      content: '此操作将清除所有食物、运动和饮水记录，且无法恢复。确定要继续吗？',
      confirmText: '清除',
      confirmColor: '#FF3B30',
      success: async (res) => {
        if (res.confirm) {
          try {
            DataService.clearAllData()
            showSuccess('数据已清除')
          } catch (error) {
            console.error('清除数据失败:', error)
            showError('清除失败，请重试')
          }
        }
      }
    })
  },

  /**
   * 退出登录
   */
  logout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          AuthService.logout()
        }
      }
    })
  },

  /**
   * 计算BMI
   */
  calculateBMI() {
    const { weight, height } = this.data.userInfo
    if (weight > 0 && height > 0) {
      const heightInMeters = height / 100
      return Math.round((weight / (heightInMeters * heightInMeters)) * 10) / 10
    }
    return 0
  },

  /**
   * 获取BMI状态
   */
  getBMIStatus() {
    const bmi = this.calculateBMI()
    if (bmi === 0) return ''
    if (bmi < 18.5) return '偏瘦'
    if (bmi < 24) return '正常'
    if (bmi < 28) return '超重'
    return '肥胖'
  },

  /**
   * 获取性别显示文本
   */
  getGenderText(gender) {
    const option = this.data.genderOptions.find(item => item.value === gender)
    return option ? option.label : '未设置'
  },

  /**
   * 获取活动水平显示文本
   */
  getActivityLevelText(activityLevel) {
    const option = this.data.activityLevelOptions.find(item => item.value === activityLevel)
    return option ? option.label : '未设置'
  }
})