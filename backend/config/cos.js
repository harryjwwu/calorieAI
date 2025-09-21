require('dotenv').config();
const COS = require('cos-nodejs-sdk-v5');

// COS配置
const cosConfig = {
  SecretId: process.env.TENCENT_SECRET_ID,
  SecretKey: process.env.TENCENT_SECRET_KEY,
  Region: process.env.TENCENT_COS_REGION || 'ap-beijing',
  Bucket: process.env.TENCENT_COS_BUCKET,
  Domain: process.env.TENCENT_COS_DOMAIN, // 自定义域名（可选）
  UploadPath: process.env.TENCENT_COS_UPLOAD_PATH || 'calorie-tracker',
  Enable: process.env.TENCENT_COS_ENABLE === 'true'
};

// 初始化COS实例
const cos = new COS({
  SecretId: cosConfig.SecretId,
  SecretKey: cosConfig.SecretKey,
  FileParallelLimit: 3,
  ChunkParallelLimit: 8,
  ChunkSize: 1024 * 1024 * 8, // 8MB
  SliceSize: 1024 * 1024 * 8, // 8MB
  Protocol: 'https:',
});

// 生成唯一文件名
const generateFileName = (originalName, prefix = '') => {
  const timestamp = Date.now();
  const randomNum = Math.floor(Math.random() * 1000);
  const ext = originalName.substring(originalName.lastIndexOf('.'));
  const baseName = originalName.substring(0, originalName.lastIndexOf('.'));
  return `${prefix}${timestamp}_${randomNum}${ext}`;
};

// 生成COS文件路径
const generateCOSPath = (fileName, userId, type = 'images') => {
  const datePath = new Date().toISOString().substring(0, 10); // YYYY-MM-DD
  return `${cosConfig.UploadPath}/${type}/${userId}/${datePath}/${fileName}`;
};

// 生成完整的文件URL
const generateFileURL = (key) => {
  if (cosConfig.Domain) {
    return `${cosConfig.Domain}/${key}`;
  }
  return `https://${cosConfig.Bucket}.cos.${cosConfig.Region}.myqcloud.com/${key}`;
};

// 生成缩略图URL（腾讯云CI图片处理）
const generateThumbnailURL = (originalURL, width = 200, height = 200, quality = 80) => {
  if (!originalURL || !originalURL.includes('.myqcloud.com')) {
    return originalURL; // 如果不是COS链接，直接返回原图
  }
  
  // 腾讯云CI图片处理参数
  const params = [
    `imageMogr2/thumbnail/${width}x${height}`,
    `quality/${quality}`,
    'format/webp' // 优化格式
  ].join('/');
  
  return `${originalURL}?${params}`;
};

// 上传文件到COS
const uploadToCOS = async (buffer, fileName, userId, contentType, type = 'images') => {
  if (!cosConfig.Enable) {
    throw new Error('COS功能未启用');
  }

  const uniqueFileName = generateFileName(fileName);
  const key = generateCOSPath(uniqueFileName, userId, type);

  const result = await cos.putObject({
    Bucket: cosConfig.Bucket,
    Region: cosConfig.Region,
    Key: key,
    Body: buffer,
    ContentType: contentType,
    Headers: {
      'Cache-Control': 'max-age=31536000', // 缓存一年
    }
  });

  const fileURL = generateFileURL(key);
  const thumbnailURL = generateThumbnailURL(fileURL);

  return {
    key,
    fileName: uniqueFileName,
    url: fileURL,
    thumbnailUrl: thumbnailURL,
    result
  };
};

// 删除COS文件
const deleteFromCOS = async (key) => {
  if (!cosConfig.Enable) {
    throw new Error('COS功能未启用');
  }

  return await cos.deleteObject({
    Bucket: cosConfig.Bucket,
    Region: cosConfig.Region,
    Key: key
  });
};

// 获取预签名上传URL
const getUploadSignature = (fileName, userId, contentType, type = 'images') => {
  if (!cosConfig.Enable) {
    throw new Error('COS功能未启用');
  }

  const uniqueFileName = generateFileName(fileName);
  const key = generateCOSPath(uniqueFileName, userId, type);
  
  const signedUrl = cos.getObjectUrl({
    Bucket: cosConfig.Bucket,
    Region: cosConfig.Region,
    Key: key,
    Method: 'PUT',
    Expires: 3600, // 1小时有效期
    Headers: {
      'Content-Type': contentType
    },
    Sign: true
  });

  const fileURL = generateFileURL(key);
  const thumbnailURL = generateThumbnailURL(fileURL);

  return {
    uploadUrl: signedUrl,
    key,
    fileName: uniqueFileName,
    fileUrl: fileURL,
    thumbnailUrl: thumbnailURL
  };
};

module.exports = {
  cos,
  cosConfig,
  generateFileName,
  generateCOSPath,
  generateFileURL,
  generateThumbnailURL,
  uploadToCOS,
  deleteFromCOS,
  getUploadSignature
};