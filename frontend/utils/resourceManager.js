/**
 * 资源管理工具类
 * 负责图片、视频等资源的加载、缓存和优化
 */
class ResourceManager {
  constructor() {
    this.imageCache = new Map();
    this.loadingPromises = new Map();
    this.deviceInfo = null;
    this.init();
  }

  /**
   * 初始化设备信息
   */
  init() {
    wx.getSystemInfo({
      success: (res) => {
        this.deviceInfo = res;
        console.log('设备信息:', res);
      }
    });
  }

  /**
   * 预加载图片资源
   * @param {Array} imageUrls - 图片URL数组
   * @returns {Promise} 加载完成的Promise
   */
  preloadImages(imageUrls) {
    const promises = imageUrls.map(url => this.loadImage(url));
    return Promise.allSettled(promises);
  }

  /**
   * 加载单个图片
   * @param {string} url - 图片URL
   * @returns {Promise} 加载完成的Promise
   */
  loadImage(url) {
    // 如果已经缓存，直接返回
    if (this.imageCache.has(url)) {
      return Promise.resolve(this.imageCache.get(url));
    }

    // 如果正在加载，返回现有的Promise
    if (this.loadingPromises.has(url)) {
      return this.loadingPromises.get(url);
    }

    const promise = new Promise((resolve, reject) => {
      const image = wx.createImage();
      
      image.onload = () => {
        this.imageCache.set(url, {
          url,
          width: image.width,
          height: image.height,
          loadTime: Date.now()
        });
        this.loadingPromises.delete(url);
        resolve(image);
      };

      image.onerror = (error) => {
        console.error('图片加载失败:', url, error);
        this.loadingPromises.delete(url);
        reject(error);
      };

      image.src = url;
    });

    this.loadingPromises.set(url, promise);
    return promise;
  }

  /**
   * 检查是否为低端设备
   * @returns {boolean} 是否为低端设备
   */
  isLowEndDevice() {
    if (!this.deviceInfo) return false;

    const { model, system, benchmarkLevel } = this.deviceInfo;
    
    // 根据基准性能等级判断
    if (benchmarkLevel !== undefined && benchmarkLevel < 30) {
      return true;
    }

    // 根据系统版本判断
    if (system.includes('iOS')) {
      const version = parseFloat(system.match(/[\d.]+/)[0]);
      return version < 12;
    }

    if (system.includes('Android')) {
      const version = parseFloat(system.match(/[\d.]+/)[0]);
      return version < 8;
    }

    return false;
  }

  /**
   * 获取优化后的视频配置
   * @returns {Object} 视频配置
   */
  getOptimizedVideoConfig() {
    const isLowEnd = this.isLowEndDevice();
    
    return {
      // 低端设备禁用视频自动播放
      autoplay: !isLowEnd,
      // 低端设备使用较低的视频质量
      quality: isLowEnd ? 'low' : 'high',
      // 低端设备禁用硬件加速
      enableHardwareAcceleration: !isLowEnd,
      // 预加载策略
      preload: isLowEnd ? 'none' : 'metadata'
    };
  }

  /**
   * 获取优化后的图片配置
   * @param {string} originalUrl - 原始图片URL
   * @returns {Object} 图片配置
   */
  getOptimizedImageConfig(originalUrl) {
    const isLowEnd = this.isLowEndDevice();
    const { pixelRatio, windowWidth } = this.deviceInfo || {};

    return {
      // 根据设备像素比和屏幕宽度选择合适的图片尺寸
      src: this.getOptimizedImageUrl(originalUrl, windowWidth, pixelRatio),
      // 低端设备使用懒加载
      lazyLoad: isLowEnd,
      // 图片模式
      mode: 'aspectFill'
    };
  }

  /**
   * 获取优化后的图片URL
   * @param {string} originalUrl - 原始URL
   * @param {number} width - 目标宽度
   * @param {number} pixelRatio - 像素比
   * @returns {string} 优化后的URL
   */
  getOptimizedImageUrl(originalUrl, width = 750, pixelRatio = 2) {
    // 如果是本地图片，直接返回
    if (originalUrl.startsWith('/')) {
      return originalUrl;
    }

    // 计算目标尺寸
    const targetWidth = Math.ceil(width * pixelRatio);
    
    // 这里可以根据实际的CDN服务添加尺寸参数
    // 例如：return `${originalUrl}?w=${targetWidth}&q=80`;
    return originalUrl;
  }

  /**
   * 清理过期缓存
   * @param {number} maxAge - 最大缓存时间(毫秒)
   */
  cleanExpiredCache(maxAge = 30 * 60 * 1000) { // 默认30分钟
    const now = Date.now();
    
    for (const [url, data] of this.imageCache.entries()) {
      if (now - data.loadTime > maxAge) {
        this.imageCache.delete(url);
      }
    }
  }

  /**
   * 获取缓存统计信息
   * @returns {Object} 缓存统计
   */
  getCacheStats() {
    return {
      imageCount: this.imageCache.size,
      loadingCount: this.loadingPromises.size,
      deviceInfo: this.deviceInfo
    };
  }

  /**
   * 清空所有缓存
   */
  clearCache() {
    this.imageCache.clear();
    this.loadingPromises.clear();
  }
}

// 创建单例实例
const resourceManager = new ResourceManager();

module.exports = resourceManager;