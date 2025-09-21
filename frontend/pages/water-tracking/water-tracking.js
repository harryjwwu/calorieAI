// pages/water-tracking/water-tracking.js
const DataService = require('../../services/DataService.js')
const AuthService = require('../../services/AuthService.js')
const WaterEntry = require('../../models/WaterEntry.js')
const { showError, showSuccess, formatDate } = require('../../utils/util.js')

Page({
  data: {
    dailyGoal: 2000, // ml
    currentAmount: 0, // ml
    progress: 0, // 百分比
    todayWaterEntries: [],
    quickAmounts: [
      { label: '一杯水', value: 250, icon: '/images/cup-icon.png' },
      { label: '一瓶水', value: 500, icon: '/images/bottle-icon.png' },
      { label: '大瓶水', value: 750, icon: '/images/large-bottle-icon.png' },
      { label: '一升水', value: 1000, icon: '/images/liter-icon.png' }
    ],
    customAmount: '',
    showCustomInput: false,
    currentUser: null,
    weeklyData: []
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
    this.setData({ 
      currentUser,
      dailyGoal: currentUser.dailyWaterGoal || 2000
    })
    
    this.loadWaterData()
    this.loadWeeklyData()
  },

  onShow: function () {
    // 页面显示时刷新数据
    this.loadWaterData()
  },

  /**
   * 加载饮水数据
   */
  loadWaterData() {
    const todayWaterEntries = DataService.getWaterEntriesByDate()
    const currentAmount = todayWaterEntries.reduce((sum, entry) => sum + entry.amount, 0)
    const progress = Math.min((currentAmount / this.data.dailyGoal) * 100, 100)

    this.setData({
      todayWaterEntries,
      currentAmount,
      progress: Math.round(progress)
    })
  },

  /**
   * 加载一周数据
   */
  loadWeeklyData() {
    const weeklyData = []
    const today = new Date()
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      
      const waterEntries = DataService.getWaterEntriesByDate(date)
      const totalAmount = waterEntries.reduce((sum, entry) => sum + entry.amount, 0)
      const progress = Math.min((totalAmount / this.data.dailyGoal) * 100, 100)
      
      weeklyData.push({
        date: formatDate(date),
        dayName: this.getDayName(date),
        amount: totalAmount,
        progress: Math.round(progress),
        isToday: i === 0
      })
    }

    this.setData({ weeklyData })
  },

  /**
   * 获取星期名称
   */
  getDayName(date) {
    const days = ['日', '一', '二', '三', '四', '五', '六']
    return days[date.getDay()]
  },

  /**
   * 快速添加水分
   */
  async quickAddWater(e) {
    const amount = e.currentTarget.dataset.amount
    await this.addWaterEntry(parseInt(amount))
  },

  /**
   * 显示自定义输入
   */
  showCustomInput() {
    this.setData({ showCustomInput: true })
  },

  /**
   * 隐藏自定义输入
   */
  hideCustomInput() {
    this.setData({ 
      showCustomInput: false,
      customAmount: ''
    })
  },

  /**
   * 自定义数量输入
   */
  onCustomAmountInput(e) {
    this.setData({ customAmount: e.detail.value })
  },

  /**
   * 添加自定义水分
   */
  async addCustomWater() {
    const amount = parseInt(this.data.customAmount)
    
    if (!amount || amount <= 0) {
      showError('请输入有效的饮水量')
      return
    }

    if (amount > 5000) {
      showError('单次饮水量不能超过5000ml')
      return
    }

    await this.addWaterEntry(amount)
    this.hideCustomInput()
  },

  /**
   * 添加饮水记录
   */
  async addWaterEntry(amount) {
    try {
      const currentUser = AuthService.getCurrentUser()
      if (!currentUser) {
        showError('用户未登录')
        return
      }

      const waterData = {
        userId: currentUser.id,
        amount: amount
      }

      await DataService.addWaterEntry(waterData)
      
      // 刷新数据
      this.loadWaterData()
      this.loadWeeklyData()
      
      // 检查是否达成目标
      const newCurrentAmount = this.data.currentAmount + amount
      if (newCurrentAmount >= this.data.dailyGoal && this.data.currentAmount < this.data.dailyGoal) {
        wx.showModal({
          title: '恭喜！',
          content: '您已完成今日饮水目标！',
          showCancel: false,
          confirmText: '太棒了'
        })
      } else {
        showSuccess(`已添加${amount}ml水分`)
      }

    } catch (error) {
      console.error('添加饮水记录失败:', error)
      showError('添加失败，请重试')
    }
  },

  /**
   * 删除饮水记录
   */
  async deleteWaterEntry(e) {
    const entryId = e.currentTarget.dataset.id
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条饮水记录吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await DataService.deleteEntry(entryId, 'water')
            showSuccess('删除成功')
            this.loadWaterData()
            this.loadWeeklyData()
          } catch (error) {
            console.error('删除饮水记录失败:', error)
            showError('删除失败，请重试')
          }
        }
      }
    })
  },

  /**
   * 设置每日目标
   */
  setDailyGoal() {
    wx.showModal({
      title: '设置每日饮水目标',
      editable: true,
      placeholderText: this.data.dailyGoal.toString(),
      success: async (res) => {
        if (res.confirm && res.content) {
          const newGoal = parseInt(res.content)
          if (newGoal > 0 && newGoal <= 10000) {
            try {
              await AuthService.setDailyGoals(this.data.currentUser.dailyCalorieGoal, newGoal)
              this.setData({ dailyGoal: newGoal })
              this.loadWaterData()
              this.loadWeeklyData()
              showSuccess('目标设置成功')
            } catch (error) {
              showError('设置失败，请重试')
            }
          } else {
            showError('请输入有效的目标值(1-10000ml)')
          }
        }
      }
    })
  },

  /**
   * 格式化水量显示
   */
  formatAmount(amount) {
    if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1)}L`
    }
    return `${amount}ml`
  },

  /**
   * 格式化时间显示
   */
  formatTime(date) {
    const d = new Date(date)
    const hours = d.getHours().toString().padStart(2, '0')
    const minutes = d.getMinutes().toString().padStart(2, '0')
    return `${hours}:${minutes}`
  }
})