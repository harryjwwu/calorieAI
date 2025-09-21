const express = require('express');
const { query, formatDateTime } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validateUserUpdate, validateGoalUpdate } = require('../middleware/validation');

const router = express.Router();

/**
 * 获取用户信息
 * GET /api/users/profile
 */
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await query('SELECT * FROM users WHERE id = ?', [req.userId]);
    
    if (user.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const userInfo = {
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
      user: userInfo
    });

  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ error: '获取用户信息失败' });
  }
});

/**
 * 更新用户信息
 * PUT /api/users/profile
 */
router.put('/profile', authenticateToken, validateUserUpdate, async (req, res) => {
  try {
    const {
      nickname,
      gender,
      age,
      weight,
      height,
      activityLevel
    } = req.body;

    await query(`
      UPDATE users 
      SET nickname = ?, gender = ?, age = ?, weight = ?, height = ?, 
          activity_level = ?, updated_at = ?
      WHERE id = ?
    `, [
      nickname,
      gender,
      age,
      weight,
      height,
      activityLevel,
      formatDateTime(),
      req.userId
    ]);

    // 返回更新后的用户信息
    const user = await query('SELECT * FROM users WHERE id = ?', [req.userId]);
    
    const userInfo = {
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
      message: '用户信息更新成功',
      user: userInfo
    });

  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json({ error: '更新用户信息失败' });
  }
});

/**
 * 更新每日目标
 * PUT /api/users/goals
 */
router.put('/goals', authenticateToken, validateGoalUpdate, async (req, res) => {
  try {
    const { dailyCalorieGoal, dailyWaterGoal } = req.body;

    await query(`
      UPDATE users 
      SET daily_calorie_goal = ?, daily_water_goal = ?, updated_at = ?
      WHERE id = ?
    `, [
      dailyCalorieGoal,
      dailyWaterGoal,
      formatDateTime(),
      req.userId
    ]);

    res.json({
      success: true,
      message: '目标更新成功',
      goals: {
        dailyCalorieGoal,
        dailyWaterGoal
      }
    });

  } catch (error) {
    console.error('更新目标错误:', error);
    res.status(500).json({ error: '更新目标失败' });
  }
});

/**
 * 计算用户BMI和BMR
 * GET /api/users/health-metrics
 */
router.get('/health-metrics', authenticateToken, async (req, res) => {
  try {
    const user = await query('SELECT * FROM users WHERE id = ?', [req.userId]);
    
    if (user.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const { weight, height, age, gender } = user[0];
    
    let bmi = 0;
    let bmr = 0;
    let recommendedCalories = 0;

    // 计算BMI
    if (weight > 0 && height > 0) {
      const heightInMeters = height / 100;
      bmi = Math.round((weight / (heightInMeters * heightInMeters)) * 10) / 10;
    }

    // 计算BMR (基础代谢率)
    if (weight > 0 && height > 0 && age > 0 && gender) {
      if (gender === 'male') {
        bmr = Math.round(88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age));
      } else {
        bmr = Math.round(447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age));
      }

      // 根据活动水平计算推荐卡路里
      const activityMultipliers = {
        low: 1.2,
        moderate: 1.55,
        high: 1.9
      };
      
      const multiplier = activityMultipliers[user[0].activity_level] || 1.55;
      recommendedCalories = Math.round(bmr * multiplier);
    }

    // BMI状态
    let bmiStatus = '';
    if (bmi > 0) {
      if (bmi < 18.5) bmiStatus = '偏瘦';
      else if (bmi < 24) bmiStatus = '正常';
      else if (bmi < 28) bmiStatus = '超重';
      else bmiStatus = '肥胖';
    }

    res.json({
      success: true,
      metrics: {
        bmi,
        bmiStatus,
        bmr,
        recommendedCalories,
        currentGoals: {
          dailyCalorieGoal: user[0].daily_calorie_goal,
          dailyWaterGoal: user[0].daily_water_goal
        }
      }
    });

  } catch (error) {
    console.error('计算健康指标错误:', error);
    res.status(500).json({ error: '计算健康指标失败' });
  }
});

/**
 * 删除用户账户
 * DELETE /api/users/account
 */
router.delete('/account', authenticateToken, async (req, res) => {
  try {
    // 删除用户及其所有相关数据（通过外键级联删除）
    await query('DELETE FROM users WHERE id = ?', [req.userId]);

    res.json({
      success: true,
      message: '账户删除成功'
    });

  } catch (error) {
    console.error('删除账户错误:', error);
    res.status(500).json({ error: '删除账户失败' });
  }
});

module.exports = router;