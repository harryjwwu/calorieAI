// Cal AI 小程序配置文件

const config = {
  // API配置
  API_BASE_URL: 'http://localhost:3000/api',
  
  // 应用信息
  APP_NAME: 'Cal AI',
  VERSION: '1.0.0',
  
  // 调试模式
  DEBUG: true,
  
  // 请求配置
  REQUEST_TIMEOUT: 10000, // 10秒超时
  
  // 图片上传配置
  UPLOAD_CONFIG: {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
    QUALITY: 80 // 压缩质量
  },
  
  // 分页配置
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 20,
    MAX_PAGE_SIZE: 50
  },
  
  // 缓存配置
  CACHE: {
    USER_INFO_KEY: 'cal_ai_user_info',
    TOKEN_KEY: 'cal_ai_token',
    SETTINGS_KEY: 'cal_ai_settings'
  },
  
  // 默认目标值
  DEFAULT_GOALS: {
    DAILY_CALORIE: 2000,
    DAILY_PROTEIN: 120,
    DAILY_CARB: 250,
    DAILY_FAT: 70,
    DAILY_WATER: 2000
  },
  
  // 颜色主题
  COLORS: {
    PRIMARY: '#4CAF50',
    SECONDARY: '#FFC107',
    SUCCESS: '#4CAF50',
    WARNING: '#FF9800',
    ERROR: '#F44336',
    INFO: '#2196F3'
  }
};

module.exports = config;