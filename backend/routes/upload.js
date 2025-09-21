const express = require('express');
const path = require('path');
const { authenticateToken } = require('../middleware/auth');
const { upload, handleUploadError, checkCOSConfig } = require('../middleware/upload');
const { 
  cosConfig, 
  uploadToCOS, 
  deleteFromCOS, 
  getUploadSignature,
  generateThumbnailURL 
} = require('../config/cos');

const router = express.Router();

/**
 * 上传图片到腾讯云COS
 * POST /api/upload/image
 */
router.post('/image', authenticateToken, checkCOSConfig, upload.single('image'), handleUploadError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false,
        error: '请选择要上传的图片' 
      });
    }

    const file = req.file;
    
    // 上传到腾讯云COS
    const uploadResult = await uploadToCOS(
      file.buffer,
      file.originalname,
      req.userId,
      file.mimetype,
      'food-images'
    );

    res.json({
      success: true,
      message: '图片上传成功',
      data: {
        url: uploadResult.url,
        thumbnailUrl: uploadResult.thumbnailUrl,
        fileName: uploadResult.fileName,
        key: uploadResult.key,
        originalName: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
        storage: 'cos'
      }
    });

  } catch (error) {
    console.error('图片上传失败:', error);
    
    if (error.message === '只允许上传图片文件') {
      return res.status(400).json({ 
        success: false,
        error: error.message 
      });
    }
    
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ 
        success: false,
        error: '文件大小超出限制' 
      });
    }
    
    res.status(500).json({ 
      success: false,
      error: '图片上传失败，请重试' 
    });
  }
});

/**
 * 批量上传图片
 * POST /api/upload/images
 */
router.post('/images', authenticateToken, checkCOSConfig, upload.array('images', 5), handleUploadError, async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ 
        success: false,
        error: '请选择要上传的图片' 
      });
    }

    const uploadPromises = req.files.map(async (file) => {
      const uploadResult = await uploadToCOS(
        file.buffer,
        file.originalname,
        req.userId,
        file.mimetype,
        'food-images'
      );

      return {
        url: uploadResult.url,
        thumbnailUrl: uploadResult.thumbnailUrl,
        fileName: uploadResult.fileName,
        key: uploadResult.key,
        originalName: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
        storage: 'cos'
      };
    });

    const results = await Promise.all(uploadPromises);

    res.json({
      success: true,
      message: `成功上传${results.length}张图片`,
      data: results
    });

  } catch (error) {
    console.error('批量图片上传失败:', error);
    res.status(500).json({ 
      success: false,
      error: '图片上传失败，请重试' 
    });
  }
});

/**
 * 删除图片
 * DELETE /api/upload/image
 */
router.delete('/image', authenticateToken, checkCOSConfig, async (req, res) => {
  try {
    const { key } = req.body;
    
    if (!key) {
      return res.status(400).json({ 
        success: false,
        error: '请提供要删除的文件key' 
      });
    }

    // 验证文件是否属于当前用户
    if (!key.includes(req.userId)) {
      return res.status(403).json({ 
        success: false,
        error: '无权删除此文件' 
      });
    }

    // 从腾讯云COS删除文件
    await deleteFromCOS(key);

    res.json({
      success: true,
      message: '图片删除成功'
    });

  } catch (error) {
    console.error('图片删除失败:', error);
    res.status(500).json({ 
      success: false,
      error: '图片删除失败，请重试' 
    });
  }
});

/**
 * 获取上传签名（用于前端直传）
 * GET /api/upload/signature
 */
router.get('/signature', authenticateToken, checkCOSConfig, (req, res) => {
  try {
    const { fileName, fileType } = req.query;
    
    if (!fileName || !fileType) {
      return res.status(400).json({ 
        success: false,
        error: '缺少必要参数' 
      });
    }

    // 生成上传签名
    const signatureData = getUploadSignature(fileName, req.userId, fileType, 'food-images');

    res.json({
      success: true,
      data: signatureData
    });

  } catch (error) {
    console.error('生成上传签名失败:', error);
    res.status(500).json({ 
      success: false,
      error: '生成上传签名失败: ' + error.message 
    });
  }
});

/**
 * 获取COS配置信息（前端用）
 * GET /api/upload/config
 */
router.get('/config', authenticateToken, (req, res) => {
  res.json({
    success: true,
    data: {
      enabled: cosConfig.Enable,
      region: cosConfig.Region,
      bucket: cosConfig.Bucket,
      domain: cosConfig.Domain,
      uploadPath: cosConfig.UploadPath,
      maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024
    }
  });
});

/**
 * 生成缩略图URL
 * POST /api/upload/thumbnail
 */
router.post('/thumbnail', authenticateToken, (req, res) => {
  try {
    const { imageUrl, width = 200, height = 200, quality = 80 } = req.body;
    
    if (!imageUrl) {
      return res.status(400).json({ 
        success: false,
        error: '请提供图片URL' 
      });
    }

    const thumbnailUrl = generateThumbnailURL(imageUrl, width, height, quality);

    res.json({
      success: true,
      data: {
        originalUrl: imageUrl,
        thumbnailUrl: thumbnailUrl,
        width: parseInt(width),
        height: parseInt(height),
        quality: parseInt(quality)
      }
    });

  } catch (error) {
    console.error('生成缩略图URL失败:', error);
    res.status(500).json({ 
      success: false,
      error: '生成缩略图URL失败' 
    });
  }
});

module.exports = router;