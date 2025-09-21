const multer = require('multer');
const { cosConfig } = require('../config/cos');

// 配置multer用于处理文件上传
const storage = multer.memoryStorage();

// 文件过滤器
const fileFilter = (req, file, cb) => {
  // 只允许图片文件
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('只允许上传图片文件'), false);
  }
};

// 创建multer实例
const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB
    files: 5 // 最多5个文件
  },
  fileFilter: fileFilter
});

// 错误处理中间件
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: '文件大小超出限制，最大允许5MB'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: '文件数量超出限制，最多允许5个文件'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        error: '意外的文件字段'
      });
    }
    return res.status(400).json({
      success: false,
      error: '文件上传失败: ' + error.message
    });
  } else if (error) {
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
  next();
};

// 检查COS配置中间件
const checkCOSConfig = (req, res, next) => {
  if (!cosConfig.Enable) {
    return res.status(400).json({
      success: false,
      error: 'COS对象存储未启用，请联系管理员配置'
    });
  }
  
  if (!cosConfig.SecretId || !cosConfig.SecretKey || !cosConfig.Bucket || !cosConfig.Region) {
    return res.status(500).json({
      success: false,
      error: 'COS配置不完整，请联系管理员'
    });
  }
  
  next();
};

module.exports = {
  upload,
  handleUploadError,
  checkCOSConfig
};