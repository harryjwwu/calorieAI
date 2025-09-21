/**
 * VideoBackground 视频背景组件
 * 用于登录页面的背景视频播放功能
 */

Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 视频源地址
    src: {
      type: String,
      value: ''
    },
    // 视频封面图片
    poster: {
      type: String,
      value: ''
    },
    // 是否自动播放
    autoplay: {
      type: Boolean,
      value: true
    },
    // 是否循环播放
    loop: {
      type: Boolean,
      value: true
    },
    // 是否静音播放
    muted: {
      type: Boolean,
      value: true
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    // 视频是否准备就绪
    isVideoReady: false,
    // 是否显示降级图片
    showFallback: false,
    // 视频播放状态
    isPlaying: false,
    // 视频加载错误状态
    hasError: false
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 视频准备就绪事件处理
     */
    onVideoReady() {
      console.log('VideoBackground: 视频准备就绪');
      this.setData({ 
        isVideoReady: true,
        hasError: false
      });
      
      // 触发自定义事件通知父组件
      this.triggerEvent('videoready', {
        ready: true
      });
    },

    /**
     * 视频加载错误事件处理
     */
    onVideoError(e) {
      console.error('VideoBackground: 视频加载失败', e.detail);
      
      // 记录错误
      console.error('视频组件加载失败:', e.detail);
      
      this.setData({ 
        showFallback: true,
        hasError: true,
        isVideoReady: false
      });
      
      // 触发自定义事件通知父组件
      this.triggerEvent('videoerror', {
        error: e.detail,
        fallback: true
      });
    },

    /**
     * 视频开始播放事件处理
     */
    onVideoPlay() {
      console.log('VideoBackground: 视频开始播放');
      this.setData({ isPlaying: true });
      
      // 触发自定义事件通知父组件
      this.triggerEvent('videoplay', {
        playing: true
      });
    },

    /**
     * 视频暂停事件处理
     */
    onVideoPause() {
      console.log('VideoBackground: 视频暂停播放');
      this.setData({ isPlaying: false });
      
      // 触发自定义事件通知父组件
      this.triggerEvent('videopause', {
        playing: false
      });
    },

    /**
     * 视频播放结束事件处理
     */
    onVideoEnded() {
      console.log('VideoBackground: 视频播放结束');
      this.setData({ isPlaying: false });
      
      // 触发自定义事件通知父组件
      this.triggerEvent('videoended', {
        ended: true
      });
    },

    /**
     * 视频缓冲等待事件处理
     */
    onVideoWaiting() {
      console.log('VideoBackground: 视频缓冲中');
      // 可以显示加载指示器
    },

    /**
     * 视频可以播放事件处理
     */
    onVideoCanPlay() {
      console.log('VideoBackground: 视频可以播放');
      // 视频准备就绪，可以开始播放
    },

    /**
     * 手动重试加载视频
     */
    retryVideo() {
      console.log('VideoBackground: 重试加载视频');
      
      // 检查网络状态
      wx.getNetworkType({
        success: (res) => {
          if (res.networkType === 'none') {
            console.error('重试时网络不可用');
            wx.showToast({
              title: '网络连接不可用',
              icon: 'error',
              duration: 2000
            });
            return;
          }
          
          // 重置状态并重试
          this.setData({
            showFallback: false,
            hasError: false,
            isVideoReady: false
          });
          
          wx.showToast({
            title: '正在重新加载视频',
            icon: 'loading',
            duration: 2000
          });
        },
        fail: (error) => {
          console.error('网络检查失败:', error);
        }
      });
    },

    /**
     * 获取当前视频状态
     */
    getVideoState() {
      return {
        isReady: this.data.isVideoReady,
        isPlaying: this.data.isPlaying,
        hasError: this.data.hasError,
        showFallback: this.data.showFallback
      };
    },

    /**
     * 手动播放视频
     */
    playVideo() {
      if (this.videoContext) {
        this.videoContext.play();
      }
    },

    /**
     * 手动暂停视频
     */
    pauseVideo() {
      if (this.videoContext) {
        this.videoContext.pause();
      }
    },

    /**
     * 切换播放状态
     */
    toggleVideo() {
      if (this.data.isPlaying) {
        this.pauseVideo();
      } else {
        this.playVideo();
      }
    },

    /**
     * 处理页面显示时的视频控制
     */
    handlePageShow() {
      // 简化的自动播放逻辑
      if (this.properties.autoplay && !this.data.hasError) {
        setTimeout(() => {
          this.playVideo();
        }, 500); // 延迟播放确保页面完全加载
      }
    },

    /**
     * 处理页面隐藏时的视频控制
     */
    handlePageHide() {
      if (this.data.isPlaying) {
        this.pauseVideo();
      }
    }
  },

  /**
   * 组件生命周期函数-组件实例刚刚被创建
   */
  created() {
    console.log('VideoBackground: 组件创建');
  },

  /**
   * 组件生命周期函数-组件实例进入页面节点树
   */
  attached() {
    console.log('VideoBackground: 组件附加到页面');
    
    // 创建视频上下文
    this.videoContext = wx.createVideoContext('background-video', this);
    
    // 监听页面显示隐藏事件
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    
    if (currentPage) {
      // 保存原始的页面生命周期函数
      this.originalOnShow = currentPage.onShow;
      this.originalOnHide = currentPage.onHide;
      
      // 重写页面生命周期函数
      currentPage.onShow = () => {
        if (this.originalOnShow) {
          this.originalOnShow.call(currentPage);
        }
        this.handlePageShow();
      };
      
      currentPage.onHide = () => {
        if (this.originalOnHide) {
          this.originalOnHide.call(currentPage);
        }
        this.handlePageHide();
      };
    }
  },

  /**
   * 组件生命周期函数-组件实例被从页面节点树移除
   */
  detached() {
    console.log('VideoBackground: 组件从页面移除');
    
    // 清理视频上下文
    if (this.videoContext) {
      this.videoContext = null;
    }
    
    // 恢复页面原始生命周期函数
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    
    if (currentPage && this.originalOnShow && this.originalOnHide) {
      currentPage.onShow = this.originalOnShow;
      currentPage.onHide = this.originalOnHide;
    }
  }
});