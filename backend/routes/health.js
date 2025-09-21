const express = require('express');
const router = express.Router();

/**
 * 健康检查接口
 * GET /api/health
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      uptime: process.uptime(),
      memory: process.memoryUsage()
    },
    message: 'Cal AI 后端服务运行正常'
  });
});

/**
 * 数据库连接检查
 * GET /api/health/db
 */
router.get('/db', async (req, res) => {
  try {
    const { pool } = require('../config/database');
    
    // 简单的数据库查询测试
    const [rows] = await pool.execute('SELECT 1 as test');
    
    res.json({
      success: true,
      data: {
        database: 'connected',
        timestamp: new Date().toISOString(),
        testQuery: rows[0]
      },
      message: '数据库连接正常'
    });
  } catch (error) {
    console.error('数据库健康检查失败:', error);
    res.status(500).json({
      success: false,
      error: '数据库连接失败',
      details: error.message
    });
  }
});

module.exports = router;