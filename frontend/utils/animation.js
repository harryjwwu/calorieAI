/**
 * 动画工具类
 * 提供页面加载动画和交互动画的统一管理
 */
class AnimationUtil {
  /**
   * 创建渐入动画
   * @param {string} selector - 元素选择器
   * @param {number} delay - 延迟时间(ms)
   * @param {number} duration - 动画时长(ms)
   */
  static fadeIn(selector, delay = 0, duration = 600) {
    return wx.createAnimation({
      duration,
      delay,
      timingFunction: 'ease-out'
    }).opacity(1).translateY(0).step().export();
  }

  /**
   * 创建渐出动画
   * @param {string} selector - 元素选择器
   * @param {number} delay - 延迟时间(ms)
   * @param {number} duration - 动画时长(ms)
   */
  static fadeOut(selector, delay = 0, duration = 400) {
    return wx.createAnimation({
      duration,
      delay,
      timingFunction: 'ease-in'
    }).opacity(0).translateY(-20).step().export();
  }

  /**
   * 创建缩放动画
   * @param {number} scale - 缩放比例
   * @param {number} duration - 动画时长(ms)
   */
  static scale(scale = 1.05, duration = 300) {
    return wx.createAnimation({
      duration,
      timingFunction: 'ease-out'
    }).scale(scale).step().export();
  }

  /**
   * 创建弹性动画
   * @param {number} duration - 动画时长(ms)
   */
  static bounce(duration = 600) {
    return wx.createAnimation({
      duration,
      timingFunction: 'ease-out'
    }).scale(1.1).step({
      duration: duration / 2
    }).scale(1).step().export();
  }

  /**
   * 创建滑入动画
   * @param {string} direction - 滑入方向 ('left', 'right', 'up', 'down')
   * @param {number} distance - 滑动距离(rpx)
   * @param {number} duration - 动画时长(ms)
   */
  static slideIn(direction = 'up', distance = 30, duration = 600) {
    const animation = wx.createAnimation({
      duration,
      timingFunction: 'ease-out'
    });

    switch (direction) {
      case 'left':
        return animation.translateX(0).opacity(1).step().export();
      case 'right':
        return animation.translateX(0).opacity(1).step().export();
      case 'up':
        return animation.translateY(0).opacity(1).step().export();
      case 'down':
        return animation.translateY(0).opacity(1).step().export();
      default:
        return animation.translateY(0).opacity(1).step().export();
    }
  }

  /**
   * 创建旋转动画
   * @param {number} degree - 旋转角度
   * @param {number} duration - 动画时长(ms)
   */
  static rotate(degree = 360, duration = 1000) {
    return wx.createAnimation({
      duration,
      timingFunction: 'linear'
    }).rotate(degree).step().export();
  }

  /**
   * 创建脉冲动画
   * @param {number} duration - 动画时长(ms)
   */
  static pulse(duration = 1000) {
    return wx.createAnimation({
      duration: duration / 2,
      timingFunction: 'ease-in-out'
    }).scale(1.05).step().scale(1).step().export();
  }

  /**
   * 延迟执行函数
   * @param {Function} callback - 回调函数
   * @param {number} delay - 延迟时间(ms)
   */
  static delay(callback, delay) {
    return setTimeout(callback, delay);
  }

  /**
   * 序列动画执行器
   * @param {Array} animations - 动画配置数组
   * @param {Object} context - 页面或组件上下文
   */
  static sequence(animations, context) {
    let totalDelay = 0;
    
    animations.forEach((config, index) => {
      const { 
        selector, 
        type, 
        delay = 0, 
        duration = 600, 
        params = {} 
      } = config;
      
      totalDelay += delay;
      
      this.delay(() => {
        let animation;
        
        switch (type) {
          case 'fadeIn':
            animation = this.fadeIn(selector, 0, duration);
            break;
          case 'slideIn':
            animation = this.slideIn(params.direction, params.distance, duration);
            break;
          case 'scale':
            animation = this.scale(params.scale, duration);
            break;
          case 'bounce':
            animation = this.bounce(duration);
            break;
          default:
            animation = this.fadeIn(selector, 0, duration);
        }
        
        if (context && context.setData) {
          context.setData({
            [selector]: animation
          });
        }
      }, totalDelay);
    });
  }
}

module.exports = AnimationUtil;