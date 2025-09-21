const express = require('express');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const { query, generateUUID, formatDateTime } = require('../config/database');
const { validateWxLogin } = require('../middleware/validation');

const router = express.Router();

/**
 * 微信小程序登录
 * POST /api/auth/wx-login
 */
router.post('/wx-login', validateWxLogin, async (req, res) => {
  try {
    const { code, userInfo } = req.body;
    
    // 调用微信API获取openid
    const wxResponse = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
      params: {
        appid: process.env.WECHAT_APP_ID,
        secret: process.env.WECHAT_APP_SECRET,
        js_code: code,
        grant_type: 'authorization_code'
      }
    });

    if (wxResponse.data.errcode) {
      return res.status(400).json({ 
        error: '微信登录失败', 
        details: wxResponse.data.errmsg 
      });
    }

    const { openid, unionid, session_key } = wxResponse.data;

    // 查找或创建用户
    let user = await query(
      'SELECT * FROM users WHERE wx_open_id = ?',
      [openid]
    );

    if (user.length === 0) {
      // 创建新用户
      const userId = generateUUID();
      await query(`
        INSERT INTO users (
          id, wx_open_id, wx_union_id, nickname, avatar, 
          daily_calorie_goal, daily_water_goal, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        userId,
        openid,
        unionid || null,
        userInfo.nickName,
        userInfo.avatarUrl,
        2000, // 默认卡路里目标
        2000, // 默认饮水目标
        formatDateTime(),
        formatDateTime()
      ]);

      user = await query('SELECT * FROM users WHERE id = ?', [userId]);
    } else {
      // 更新用户信息
      await query(`
        UPDATE users 
        SET nickname = ?, avatar = ?, wx_union_id = ?, updated_at = ?
        WHERE wx_open_id = ?
      `, [
        userInfo.nickName,
        userInfo.avatarUrl,
        unionid || user[0].wx_union_id,
        formatDateTime(),
        openid
      ]);

      user = await query('SELECT * FROM users WHERE wx_open_id = ?', [openid]);
    }

    // 生成JWT token
    const token = jwt.sign(
      { 
        userId: user[0].id, 
        openId: openid 
      },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    // 返回用户信息和token
    const userResponse = {
      id: user[0].id,
      nickname: user[0].nickname,
      avatar: user[0].avatar,
      gender: user[0].gender,
      age: user[0].age,
      weight: user[0].weight,
      height: user[0].height,
      activityLevel: user[0].activity_level,
      dailyCalorieGoal: user[0].daily_calorie_goal,
      dailyWaterGoal: user[0].daily_water_goal,
      createdAt: user[0].created_at,
      updatedAt: user[0].updated_at
    };

    res.json({
      success: true,
      token,
      user: userResponse,
      sessionKey: session_key // 用于数据解密，谨慎处理
    });

  } catch (error) {
    console.error('微信登录错误:', error);
    res.status(500).json({ error: '登录失败，请重试' });
  }
});

/**
 * 刷新token
 * POST /api/auth/refresh
 */
router.post('/refresh', async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ error: '缺少token' });
    }

    // 验证旧token（忽略过期）
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { ignoreExpiration: true });
    
    // 检查用户是否存在
    const user = await query('SELECT * FROM users WHERE id = ?', [decoded.userId]);
    
    if (user.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    // 生成新token
    const newToken = jwt.sign(
      { 
        userId: decoded.userId, 
        openId: decoded.openId 
      },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token: newToken
    });

  } catch (error) {
    console.error('刷新token错误:', error);
    res.status(401).json({ error: '无效的token' });
  }
});

/**
 * 验证token
 * GET /api/auth/verify
 */
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: '缺少token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 检查用户是否存在
    const user = await query('SELECT * FROM users WHERE id = ?', [decoded.userId]);
    
    if (user.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json({
      success: true,
      userId: decoded.userId,
      openId: decoded.openId
    });

  } catch (error) {
    console.error('验证token错误:', error);
    res.status(401).json({ error: '无效的token' });
  }
});

module.exports = router;