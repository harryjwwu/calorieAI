// pages/login-test/login-test.js
// 简化版本的登录页面，用于测试基本功能

Page({
  data: {
    isLoading: false,
    videoReady: false,
    showFallback: false
  },

  onLoad: function (options) {
    console.log('登录测试页面加载');
  },

  onReady: function () {
    console.log('登录测试页面渲染完成');
  },

  /**
   * 模拟登录
   */
  handleLogin() {
    if (this.data.isLoading) return;
    
    this.setData({ isLoading: true });
    
    // 模拟登录过程
    setTimeout(() => {
      this.setData({ isLoading: false });
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      });
      
      // 跳转到首页
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/home/home'
        });
      }, 1500);
    }, 2000);
  },

  /**
   * 视频准备就绪
   */
  onVideoReady() {
    console.log('视频准备就绪');
    this.setData({ videoReady: true });
  },

  /**
   * 视频错误
   */
  onVideoError() {
    console.log('视频加载失败，使用降级背景');
    this.setData({ 
      videoReady: false,
      showFallback: true 
    });
  }
});