// pages/simple-login/simple-login.js
// 最简化的登录页面，避免所有复杂依赖

Page({
  data: {
    isLoading: false
  },

  onLoad: function (options) {
    console.log('简化登录页面加载');
  },

  /**
   * 模拟登录
   */
  handleLogin() {
    if (this.data.isLoading) return;
    
    this.setData({ isLoading: true });
    
    wx.showLoading({
      title: '登录中...',
      mask: true
    });
    
    // 模拟登录过程
    setTimeout(() => {
      wx.hideLoading();
      this.setData({ isLoading: false });
      
      wx.showToast({
        title: '登录成功',
        icon: 'success',
        duration: 1500
      });
      
      // 跳转到首页
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/home/home'
        });
      }, 1500);
    }, 2000);
  }
});