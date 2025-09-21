// pages/login/login.js
const AuthService = require('../../services/AuthService.test.js') // 使用测试版本

// 简化的工具函数，避免复杂依赖
const SimpleUtils = {
  // 简单的动画创建
  createFadeInAnimation: (duration = 600) => {
    return wx.createAnimation({
      duration,
      timingFunction: 'ease-out'
    }).opacity(1).translateY(0).step().export();
  },
  
  // 简单的缩放动画
  createScaleAnimation: (scale = 1.05, duration = 300) => {
    return wx.createAnimation({
      duration,
      timingFunction: 'ease-out'
    }).scale(scale).step().export();
  },
  
  // 简单的错误处理
  handleError: (error, context = '') => {
    console.error(`[${context}] 错误:`, error);
  }
}

Page({
  data: {
    canIUse: wx.canIUse('button.open-type.getUserInfo'),
    isLoading: false,
    imageLoaded: false,
    imageError: false,
    iconLoaded: false,
    iconError: false,
    pageReady: false,
    loadingProgress: 0,
    // 动画数据
    brandAnimation: {},
    loginAnimation: {},
    agreementAnimation: {}
  },

  onLoad: function (options) {
    try {
      // 记录页面加载开始时间
      this.pageLoadStartTime = Date.now();
      this.imageLoadStartTime = Date.now();
      this.iconLoadStartTime = Date.now();
      
      // 设置页面错误恢复机制
      this.setupErrorRecovery();
      
      // 检查是否已经登录
      if (AuthService.checkLoginStatus()) {
        console.log('用户已登录，自动跳转首页');
        wx.showToast({
          title: '欢迎回来',
          icon: 'success',
          duration: 1500
        });
        
        // 延迟跳转，显示欢迎信息
        setTimeout(() => {
          this.redirectToHome();
        }, 1000);
        return;
      }

      // 监听网络状态变化
      this.setupNetworkMonitor();
      
      // 监听屏幕方向变化
      this.setupOrientationMonitor();
      
      // 预加载关键资源
      this.preloadResources();
    } catch (error) {
      SimpleUtils.handleError(error, 'page-load');
      this.handlePageLoadError();
    }
  },

  onReady: function () {
    // 记录页面渲染完成时间
    const pageLoadTime = Date.now() - this.pageLoadStartTime;
    console.log(`登录页面加载耗时: ${pageLoadTime}ms`);
    
    // 更新页面就绪状态
    this.setData({ pageReady: true });
    
    // 页面渲染完成后启动动画
    this.startPageAnimations();
    
    // 性能监控
    this.monitorPerformance(pageLoadTime);
    
    // 检查资源加载完成情况
    this.checkResourcesLoaded();
  },

  onShow: function () {
    // 页面显示时检查登录状态
    if (AuthService.checkLoginStatus()) {
      this.redirectToHome();
    }
  },

  // 新版授权：主动获取用户资料
  getUserProfile() {
    if (this.data.isLoading) return;
    wx.getUserProfile({
      desc: '用于完善会员资料',
      success: async (res) => {
        try {
          this.setData({ isLoading: true });
          wx.showLoading({ title: '登录中...' });
          await AuthService.wxLogin();
          wx.hideLoading();
          wx.showToast({ title: '登录成功', icon: 'success' });
          setTimeout(() => this.redirectToHome(), 600);
        } catch (e) {
          wx.hideLoading();
          wx.showToast({ title: '登录失败，请重试', icon: 'none' });
        } finally {
          this.setData({ isLoading: false });
        }
      },
      fail: () => {
        wx.showToast({ title: '需要授权才能使用完整功能', icon: 'none' });
      }
    });
  },

  /**
   * 微信登录
   */
  async handleWxLogin() {
    if (this.data.isLoading) return

    // 检查网络状态
    const networkType = await this.checkNetworkStatus();
    if (!networkType) {
      this.showNetworkError();
      return;
    }

    // 播放按钮点击动画
    this.animateLoginButton()

    this.setData({ isLoading: true })

    try {
      console.log('开始登录流程...')
      
      // 显示登录进度提示
      wx.showLoading({
        title: '登录中...',
        mask: true
      });

      await AuthService.wxLogin()
      console.log('登录成功，跳转首页')
      
      // 隐藏加载提示
      wx.hideLoading();
      
      // 显示成功提示
      wx.showToast({
        title: '登录成功',
        icon: 'success',
        duration: 1500
      });
      
      // 登录成功动画
      const successAnimation = SimpleUtils.createScaleAnimation(1.1, 400);
      this.setData({
        loginAnimation: successAnimation
      });
      
      // 延迟跳转，让用户看到成功动画
      setTimeout(() => {
        this.redirectToHome()
      }, 800);
    } catch (error) {
      console.error('登录失败:', error)
      
      // 记录登录错误
      SimpleUtils.handleError(error, 'login');
      
      // 隐藏加载提示
      wx.hideLoading();
      
      // 登录失败震动动画
      const errorAnimation = wx.createAnimation({
        duration: 100,
        timingFunction: 'ease-in-out'
      }).translateX(10).step().translateX(-10).step().translateX(0).step().export();
      
      this.setData({
        loginAnimation: errorAnimation
      });
      
      // 根据错误类型显示不同提示
      this.handleLoginError(error);
    } finally {
      this.setData({ isLoading: false })
    }
  },

  /**
   * 处理登录错误
   */
  handleLoginError(error) {
    let title = '登录失败';
    let content = '请检查网络连接后重试';
    
    if (error.message) {
      if (error.message.includes('网络')) {
        title = '网络连接失败';
        content = '请检查网络连接后重试';
      } else if (error.message.includes('授权')) {
        title = '授权失败';
        content = '请允许微信授权后重试';
      } else if (error.message.includes('服务器')) {
        title = '服务器繁忙';
        content = '服务器暂时繁忙，请稍后重试';
      } else {
        content = error.message;
      }
    }

    wx.showModal({
      title,
      content,
      showCancel: true,
      cancelText: '取消',
      confirmText: '重试',
      success: (res) => {
        if (res.confirm) {
          // 用户选择重试
          setTimeout(() => {
            this.handleWxLogin();
          }, 500);
        }
      }
    });
  },

  /**
   * 检查网络状态
   */
  async checkNetworkStatus() {
    return new Promise((resolve) => {
      wx.getNetworkType({
        success: (res) => {
          const networkType = res.networkType;
          if (networkType === 'none') {
            resolve(false);
          } else {
            resolve(networkType);
          }
        },
        fail: () => {
          resolve(false);
        }
      });
    });
  },

  /**
   * 显示网络错误提示
   */
  showNetworkError() {
    wx.showModal({
      title: '网络连接失败',
      content: '请检查网络连接后重试',
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  /**
   * 设置网络状态监听
   */
  setupNetworkMonitor() {
    // 监听网络状态变化
    wx.onNetworkStatusChange((res) => {
      console.log('网络状态变化:', res);
      
      if (!res.isConnected) {
        wx.showToast({
          title: '网络连接已断开',
          icon: 'error',
          duration: 2000
        });
      } else {
        // 网络恢复时的提示
        if (this.networkDisconnected) {
          wx.showToast({
            title: '网络连接已恢复',
            icon: 'success',
            duration: 1500
          });
        }
      }
      
      this.networkDisconnected = !res.isConnected;
    });
  },

  /**
   * 设置屏幕方向监听
   */
  setupOrientationMonitor() {
    // 获取初始屏幕信息
    const systemInfo = wx.getSystemInfoSync();
    this.currentOrientation = systemInfo.screenWidth > systemInfo.screenHeight ? 'landscape' : 'portrait';
    console.log('初始屏幕方向:', this.currentOrientation);
    
    // 监听屏幕方向变化
    wx.onDeviceMotionChange((res) => {
      // 通过加速度计判断方向变化
      const { x, y, z } = res;
      let newOrientation = 'portrait';
      
      if (Math.abs(x) > Math.abs(y)) {
        newOrientation = 'landscape';
      }
      
      if (newOrientation !== this.currentOrientation) {
        this.currentOrientation = newOrientation;
        console.log('屏幕方向变化:', newOrientation);
        
        // 延迟处理，等待屏幕旋转完成
        setTimeout(() => {
          this.handleOrientationChange(newOrientation);
        }, 300);
      }
    });
  },

  /**
   * 处理屏幕方向变化
   */
  handleOrientationChange(orientation) {
    console.log('处理屏幕方向变化:', orientation);
    
    // 重新计算布局
    this.adjustLayoutForOrientation(orientation);
    
    // 重新启动动画以适应新布局
    if (this.data.pageReady) {
      setTimeout(() => {
        this.startPageAnimations();
      }, 100);
    }
  },

  /**
   * 根据屏幕方向调整布局
   */
  adjustLayoutForOrientation(orientation) {
    // 这里可以根据需要调整特定的布局参数
    if (orientation === 'landscape') {
      console.log('切换到横屏布局');
      // 横屏时的特殊处理
    } else {
      console.log('切换到竖屏布局');
      // 竖屏时的特殊处理
    }
  },

  /**
   * 性能监控
   */
  monitorPerformance(loadTime) {
    // 记录性能数据
    const performanceData = {
      pageLoadTime: loadTime,
      resourceLoadTime: this.resourceLoadTime || 0,
      imageLoadTime: this.imageLoadTime || 0,
      timestamp: new Date().toISOString(),
      page: 'login',
      deviceInfo: wx.getSystemInfoSync()
    };
    
    console.log('页面性能数据:', performanceData);
    
    // 性能警告阈值检查
    if (loadTime > 3000) {
      console.warn('登录页面加载时间过长:', loadTime + 'ms');
      this.reportPerformanceIssue('slow_page_load', { loadTime });
    }
    
    if (this.resourceLoadTime > 2000) {
      console.warn('资源加载时间过长:', this.resourceLoadTime + 'ms');
      this.reportPerformanceIssue('slow_resource_load', { resourceLoadTime: this.resourceLoadTime });
    }
    
    // 发送性能数据到服务器
    this.reportPerformance(performanceData);
  },

  /**
   * 上报性能数据
   */
  reportPerformance(data) {
    // 简化的性能上报，实际项目中可以发送到服务器
    try {
      const performanceLog = {
        type: 'performance',
        data,
        userAgent: wx.getSystemInfoSync(),
        timestamp: Date.now()
      };
      
      // 存储到本地，后续可以批量上报
      const logs = wx.getStorageSync('performance_logs') || [];
      logs.push(performanceLog);
      
      // 只保留最近50条记录
      if (logs.length > 50) {
        logs.splice(0, logs.length - 50);
      }
      
      wx.setStorageSync('performance_logs', logs);
      console.log('性能数据已记录');
    } catch (error) {
      console.warn('性能数据记录失败:', error);
    }
  },

  /**
   * 上报性能问题
   */
  reportPerformanceIssue(type, data) {
    try {
      const issueLog = {
        type: 'performance_issue',
        issueType: type,
        data,
        timestamp: Date.now(),
        page: 'login'
      };
      
      const issues = wx.getStorageSync('performance_issues') || [];
      issues.push(issueLog);
      
      // 只保留最近20条问题记录
      if (issues.length > 20) {
        issues.splice(0, issues.length - 20);
      }
      
      wx.setStorageSync('performance_issues', issues);
      console.log('性能问题已记录:', type);
    } catch (error) {
      console.warn('性能问题记录失败:', error);
    }
  },

  /**
   * 上报图片加载错误
   */
  reportImageError(imageType, errorDetail) {
    try {
      const errorLog = {
        type: 'image_load_error',
        imageType,
        errorDetail,
        timestamp: Date.now(),
        page: 'login',
        deviceInfo: wx.getSystemInfoSync()
      };
      
      const errors = wx.getStorageSync('image_errors') || [];
      errors.push(errorLog);
      
      // 只保留最近30条错误记录
      if (errors.length > 30) {
        errors.splice(0, errors.length - 30);
      }
      
      wx.setStorageSync('image_errors', errors);
      console.log('图片加载错误已记录:', imageType);
    } catch (error) {
      console.warn('图片错误记录失败:', error);
    }
  },

  /**
   * 显示用户协议详情
   */
  showUserAgreement() {
    wx.navigateTo({
      url: '/pages/agreement/agreement?type=user'
    }).catch(() => {
      // 如果页面不存在，显示简化版本
      wx.showModal({
        title: '用户协议',
        content: '感谢您使用 Cal AI 智能卡路里追踪助手。我们致力于保护您的隐私和数据安全，为您提供优质的服务体验。',
        showCancel: false,
        confirmText: '我知道了'
      });
    });
  },

  /**
   * 显示隐私政策详情
   */
  showPrivacyPolicy() {
    wx.navigateTo({
      url: '/pages/agreement/agreement?type=privacy'
    }).catch(() => {
      // 如果页面不存在，显示简化版本
      wx.showModal({
        title: '隐私政策',
        content: '我们严格遵守相关法律法规，保护您的个人信息安全。您的数据仅用于提供服务，不会泄露给第三方。',
        showCancel: false,
        confirmText: '我知道了'
      });
    });
  },

  /**
   * 预加载关键资源
   */
  async preloadResources() {
    try {
      console.log('开始预加载关键资源...');
      const startTime = Date.now();
      
      // 预加载背景图片
      const backgroundImagePromise = new Promise((resolve) => {
        wx.getImageInfo({
          src: '/images/Cal_AI登录页背景图_高分辨率.png',
          success: () => {
            console.log('背景图片预加载成功');
            resolve();
          },
          fail: (error) => {
            console.warn('背景图片预加载失败:', error);
            resolve(); // 即使失败也继续
          }
        });
      });
      
      // 预加载大脑图标
      const brainIconPromise = new Promise((resolve) => {
        wx.getImageInfo({
          src: '/images/大脑图标_小.png',
          success: () => {
            console.log('大脑图标预加载成功');
            resolve();
          },
          fail: (error) => {
            console.warn('大脑图标预加载失败:', error);
            resolve(); // 即使失败也继续
          }
        });
      });
      
      // 预加载微信图标
      const wechatIconPromise = new Promise((resolve) => {
        wx.getImageInfo({
          src: '/images/wechat-icon.png',
          success: () => {
            console.log('微信图标预加载成功');
            resolve();
          },
          fail: (error) => {
            console.warn('微信图标预加载失败:', error);
            resolve(); // 即使失败也继续
          }
        });
      });
      
      // 等待所有图片预加载完成
      await Promise.all([backgroundImagePromise, brainIconPromise, wechatIconPromise]);
      
      const loadTime = Date.now() - startTime;
      console.log(`资源预加载完成，耗时: ${loadTime}ms`);
      this.resourceLoadTime = loadTime;
    } catch (error) {
      console.warn('资源预加载失败:', error);
      SimpleUtils.handleError(error, 'resource');
    }
  },

  /**
   * Background Image Load Event Handler
   */
  onBackgroundImageLoad(e) {
    const loadEndTime = Date.now();
    this.imageLoadTime = loadEndTime - (this.imageLoadStartTime || loadEndTime);
    
    console.log('Background image loaded successfully, load time:', this.imageLoadTime + 'ms');
    
    this.setData({ 
      imageLoaded: true,
      imageError: false 
    });

    // 记录图片加载性能
    if (this.imageLoadTime > 1000) {
      console.warn('背景图片加载时间过长:', this.imageLoadTime + 'ms');
      this.reportPerformanceIssue('slow_image_load', { 
        imageType: 'background',
        loadTime: this.imageLoadTime 
      });
    }

    // 检查资源加载进度
    this.checkResourcesLoaded();
  },

  /**
   * Background Image Error Event Handler
   */
  onBackgroundImageError(e) {
    console.error('Background image load failed:', e.detail);
    
    SimpleUtils.handleError(`Background image load failed: ${JSON.stringify(e.detail)}`, 'background-image');
    
    this.setData({ 
      imageLoaded: false,
      imageError: true 
    });
    
    // 记录图片加载错误
    this.reportImageError('background', e.detail);
    
    console.log('Using fallback gradient background');
    
    // 检查资源加载进度
    this.checkResourcesLoaded();
  },

  /**
   * Brain Icon Load Event Handler
   */
  onBrainIconLoad(e) {
    const loadEndTime = Date.now();
    this.iconLoadTime = loadEndTime - (this.iconLoadStartTime || loadEndTime);
    
    console.log('Brain icon loaded successfully, load time:', this.iconLoadTime + 'ms');
    
    this.setData({ 
      iconLoaded: true,
      iconError: false 
    });

    // 记录图标加载性能
    if (this.iconLoadTime > 500) {
      console.warn('大脑图标加载时间过长:', this.iconLoadTime + 'ms');
      this.reportPerformanceIssue('slow_image_load', { 
        imageType: 'brain_icon',
        loadTime: this.iconLoadTime 
      });
    }

    // 检查资源加载进度
    this.checkResourcesLoaded();
  },

  /**
   * Brain Icon Error Event Handler
   */
  onBrainIconError(e) {
    console.error('Brain icon load failed:', e.detail);
    
    SimpleUtils.handleError(`Brain icon load failed: ${JSON.stringify(e.detail)}`, 'brain-icon');
    
    this.setData({ 
      iconLoaded: false,
      iconError: true 
    });
    
    // 记录图标加载错误
    this.reportImageError('brain_icon', e.detail);
    
    console.log('Brain icon failed to load, using fallback');
    
    // 检查资源加载进度
    this.checkResourcesLoaded();
  },

  /**
   * 设置错误恢复机制
   */
  setupErrorRecovery() {
    // 设置页面错误监听
    this.errorRecoveryTimer = setTimeout(() => {
      // 如果背景图片加载超时，启用降级模式
      if (!this.data.imageLoaded && !this.data.imageError) {
        console.warn('背景图片加载超时，启用降级模式');
        this.setData({ imageError: true });
      }
      
      // 如果大脑图标加载超时，启用降级模式
      if (!this.data.iconLoaded && !this.data.iconError) {
        console.warn('大脑图标加载超时，启用降级模式');
        this.setData({ iconError: true });
      }
    }, 10000); // 10秒超时
  },

  /**
   * 处理页面加载错误
   */
  handlePageLoadError() {
    wx.showModal({
      title: '页面加载失败',
      content: '页面可能存在问题，是否重新加载？',
      success: (res) => {
        if (res.confirm) {
          wx.reLaunch({
            url: '/pages/login/login'
          });
        }
      }
    });
  },

  /**
   * 跳转到首页
   */
  redirectToHome() {
    wx.switchTab({
      url: '/pages/home/home'
    })
  },



  /**
   * 启动页面加载动画
   */
  startPageAnimations() {
    // 简化的动画启动
    setTimeout(() => {
      this.setData({
        brandAnimation: SimpleUtils.createFadeInAnimation(800),
      });
    }, 200);
    
    setTimeout(() => {
      this.setData({
        loginAnimation: SimpleUtils.createFadeInAnimation(600),
        agreementAnimation: SimpleUtils.createFadeInAnimation(600)
      });
    }, 600);
  },

  /**
   * 登录按钮点击动画
   */
  animateLoginButton() {
    const animation = SimpleUtils.createScaleAnimation(0.95, 150);
    this.setData({
      loginAnimation: animation
    });

    // 恢复原始大小
    setTimeout(() => {
      const resetAnimation = SimpleUtils.createScaleAnimation(1, 150);
      this.setData({
        loginAnimation: resetAnimation
      });
    }, 150);
  },

  /**
   * 检查资源加载完成情况
   */
  checkResourcesLoaded() {
    const totalResources = 2; // 背景图片 + 大脑图标
    let loadedResources = 0;
    
    if (this.data.imageLoaded || this.data.imageError) {
      loadedResources++;
    }
    
    if (this.data.iconLoaded || this.data.iconError) {
      loadedResources++;
    }
    
    const progress = Math.round((loadedResources / totalResources) * 100);
    this.setData({ loadingProgress: progress });
    
    if (progress === 100) {
      console.log('所有资源加载完成');
      this.onAllResourcesLoaded();
    }
  },

  /**
   * 所有资源加载完成后的处理
   */
  onAllResourcesLoaded() {
    // 记录总加载时间
    const totalLoadTime = Date.now() - this.pageLoadStartTime;
    console.log(`页面和资源总加载时间: ${totalLoadTime}ms`);
    
    // 如果有错误，显示友好提示
    if (this.data.imageError && this.data.iconError) {
      console.warn('多个资源加载失败，可能存在网络问题');
      wx.showToast({
        title: '部分资源加载失败',
        icon: 'none',
        duration: 2000
      });
    }
    
    // 启动最终的页面动画
    this.startFinalAnimations();
  },

  /**
   * 启动最终动画
   */
  startFinalAnimations() {
    // 如果页面还没有启动动画，现在启动
    if (!this.animationsStarted) {
      this.startPageAnimations();
      this.animationsStarted = true;
    }
  },

  /**
   * 清理资源缓存
   */
  onUnload() {
    // 清理定时器
    if (this.errorRecoveryTimer) {
      clearTimeout(this.errorRecoveryTimer);
    }
    
    // 页面卸载时的清理工作
    console.log('登录页面卸载');
    
    // 取消网络监听
    wx.offNetworkStatusChange();
    
    // 取消屏幕方向监听
    wx.offDeviceMotionChange();
    
    // 清理性能监控数据
    this.cleanupPerformanceData();
  },

  /**
   * 清理性能监控数据
   */
  cleanupPerformanceData() {
    try {
      // 清理过期的性能日志（保留最近7天）
      const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      
      const performanceLogs = wx.getStorageSync('performance_logs') || [];
      const filteredLogs = performanceLogs.filter(log => log.timestamp > sevenDaysAgo);
      wx.setStorageSync('performance_logs', filteredLogs);
      
      const performanceIssues = wx.getStorageSync('performance_issues') || [];
      const filteredIssues = performanceIssues.filter(issue => issue.timestamp > sevenDaysAgo);
      wx.setStorageSync('performance_issues', filteredIssues);
      
      const imageErrors = wx.getStorageSync('image_errors') || [];
      const filteredErrors = imageErrors.filter(error => error.timestamp > sevenDaysAgo);
      wx.setStorageSync('image_errors', filteredErrors);
      
      console.log('性能监控数据清理完成');
    } catch (error) {
      console.warn('性能数据清理失败:', error);
    }
  }
})