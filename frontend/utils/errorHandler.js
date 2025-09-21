/**
 * 统一错误处理工具类
 * 提供错误分类、处理和上报功能
 */
class ErrorHandler {
  constructor() {
    this.errorQueue = [];
    this.maxQueueSize = 50;
    this.reportInterval = 30000; // 30秒上报一次
    this.setupGlobalErrorHandler();
  }

  /**
   * 设置全局错误处理
   */
  setupGlobalErrorHandler() {
    // 监听小程序错误
    wx.onError((error) => {
      this.handleError(error, 'global', 'critical');
    });

    // 监听未处理的Promise拒绝
    wx.onUnhandledRejection((res) => {
      this.handleError(res.reason, 'promise', 'error');
    });
  }

  /**
   * 处理错误
   * @param {Error|string} error - 错误对象或错误信息
   * @param {string} context - 错误上下文
   * @param {string} level - 错误级别 (info, warning, error, critical)
   * @param {Object} extra - 额外信息
   */
  handleError(error, context = 'unknown', level = 'error', extra = {}) {
    const errorInfo = this.formatError(error, context, level, extra);
    
    // 记录到控制台
    this.logError(errorInfo);
    
    // 添加到错误队列
    this.addToQueue(errorInfo);
    
    // 根据错误级别决定是否显示用户提示
    if (level === 'critical' || level === 'error') {
      this.showUserFriendlyError(errorInfo);
    }
    
    // 上报错误（可选）
    this.reportError(errorInfo);
  }

  /**
   * 格式化错误信息
   */
  formatError(error, context, level, extra) {
    const timestamp = new Date().toISOString();
    const systemInfo = this.getSystemInfo();
    
    let message, stack;
    
    if (error instanceof Error) {
      message = error.message;
      stack = error.stack;
    } else if (typeof error === 'string') {
      message = error;
      stack = new Error().stack;
    } else {
      message = JSON.stringify(error);
      stack = new Error().stack;
    }

    return {
      timestamp,
      level,
      context,
      message,
      stack,
      systemInfo,
      extra,
      id: this.generateErrorId()
    };
  }

  /**
   * 记录错误到控制台
   */
  logError(errorInfo) {
    const { level, context, message, timestamp } = errorInfo;
    const logMessage = `[${timestamp}] [${level.toUpperCase()}] [${context}] ${message}`;
    
    switch (level) {
      case 'info':
        console.info(logMessage);
        break;
      case 'warning':
        console.warn(logMessage);
        break;
      case 'error':
      case 'critical':
        console.error(logMessage);
        break;
      default:
        console.log(logMessage);
    }
  }

  /**
   * 显示用户友好的错误提示
   */
  showUserFriendlyError(errorInfo) {
    const { message, context } = errorInfo;
    let title = '操作失败';
    let content = '请稍后重试';
    
    // 根据错误上下文和消息定制提示
    if (context === 'network') {
      title = '网络连接失败';
      content = '请检查网络连接后重试';
    } else if (context === 'login') {
      title = '登录失败';
      if (message.includes('授权')) {
        content = '请允许微信授权后重试';
      } else if (message.includes('网络')) {
        content = '网络连接失败，请检查网络后重试';
      } else {
        content = '登录服务暂时不可用，请稍后重试';
      }
    } else if (context === 'video') {
      // 视频错误不显示弹窗，只记录日志
      return;
    } else if (context === 'resource') {
      title = '资源加载失败';
      content = '部分内容可能无法正常显示';
    }

    wx.showModal({
      title,
      content,
      showCancel: false,
      confirmText: '我知道了'
    });
  }

  /**
   * 添加错误到队列
   */
  addToQueue(errorInfo) {
    this.errorQueue.push(errorInfo);
    
    // 限制队列大小
    if (this.errorQueue.length > this.maxQueueSize) {
      this.errorQueue.shift();
    }
  }

  /**
   * 上报错误（可选实现）
   */
  reportError(errorInfo) {
    // 这里可以实现错误上报到服务器的逻辑
    // 例如发送到错误监控服务
    console.log('错误上报:', errorInfo);
  }

  /**
   * 获取系统信息
   */
  getSystemInfo() {
    try {
      return wx.getSystemInfoSync();
    } catch (e) {
      return { error: '无法获取系统信息' };
    }
  }

  /**
   * 生成错误ID
   */
  generateErrorId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  /**
   * 网络错误处理
   */
  handleNetworkError(error, context = 'network') {
    this.handleError(error, context, 'error', {
      type: 'network',
      url: error.url || 'unknown'
    });
  }

  /**
   * 登录错误处理
   */
  handleLoginError(error) {
    this.handleError(error, 'login', 'error', {
      type: 'authentication'
    });
  }

  /**
   * 视频错误处理
   */
  handleVideoError(error) {
    this.handleError(error, 'video', 'warning', {
      type: 'media'
    });
  }

  /**
   * 资源加载错误处理
   */
  handleResourceError(error, resourceType = 'unknown') {
    this.handleError(error, 'resource', 'warning', {
      type: 'resource',
      resourceType
    });
  }

  /**
   * 页面崩溃恢复
   */
  handlePageCrash(pagePath) {
    this.handleError('页面崩溃', 'page', 'critical', {
      pagePath,
      type: 'crash'
    });
    
    // 尝试恢复到安全页面
    wx.reLaunch({
      url: '/pages/login/login'
    });
  }

  /**
   * 获取错误统计
   */
  getErrorStats() {
    const stats = {
      total: this.errorQueue.length,
      byLevel: {},
      byContext: {},
      recent: this.errorQueue.slice(-10)
    };
    
    this.errorQueue.forEach(error => {
      stats.byLevel[error.level] = (stats.byLevel[error.level] || 0) + 1;
      stats.byContext[error.context] = (stats.byContext[error.context] || 0) + 1;
    });
    
    return stats;
  }

  /**
   * 清空错误队列
   */
  clearErrors() {
    this.errorQueue = [];
  }
}

// 创建全局实例
const errorHandler = new ErrorHandler();

module.exports = errorHandler;