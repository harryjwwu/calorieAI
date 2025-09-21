// pages/video-test/video-test.js
Page({
  data: {
    videoSrc: '/videos/login_page.mp4',
    posterSrc: '/images/logo-alt.png',
    videoReady: false,
    videoError: false,
    errorMsg: ''
  },

  onLoad: function (options) {
    console.log('Video test page loaded');
  },

  onVideoReady: function(e) {
    console.log('Video ready:', e.detail);
    this.setData({
      videoReady: true,
      videoError: false
    });
    wx.showToast({
      title: 'Video loaded successfully',
      icon: 'success'
    });
  },

  onVideoError: function(e) {
    console.error('Video error:', e.detail);
    this.setData({
      videoError: true,
      videoReady: false,
      errorMsg: JSON.stringify(e.detail)
    });
    wx.showToast({
      title: 'Video load failed',
      icon: 'error'
    });
  },

  onVideoPlay: function(e) {
    console.log('Video play:', e.detail);
  },

  onVideoPause: function(e) {
    console.log('Video pause:', e.detail);
  },

  testDirectVideo: function() {
    console.log('Testing direct video element');
  }
});