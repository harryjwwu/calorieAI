const express = require('express');
const { query, generateUUID, formatDate, formatDateTime } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validateWaterEntry } = require('../middleware/validation');

const router = express.Router();

/**
 * 添加饮水记录
 * POST /api/water/entries
 */
router.post('/entries', authenticateToken, validateWaterEntry, async (req, res) => {
  try {
    const { amount, entryDate } = req.body;

    const entryId = generateUUID();
    const date = entryDate ? new Date(entryDate) : new Date();

    await query(`
      INSERT INTO water_entries (id, user_id, amount, entry_date, created_at)
      VALUES (?, ?, ?, ?, ?)
    `, [
      entryId,
      req.userId,
      amount,
      formatDate(date),
      formatDateTime()
    ]);

    res.json({
      success: true,
      message: '饮水记录添加成功',
      entryId
    });

  } catch (error) {
    console.error('添加饮水记录错误:', error);
    res.status(500).json({ error: '添加饮水记录失败' });
  }
});

/**
 * 获取饮水记录
 * GET /api/water/entries?date=2024-01-01&limit=50
 */
router.get('/entries', authenticateToken, async (req, res) => {
  try {
    const { date, limit = 50 } = req.query;
    
    let whereClause = 'WHERE user_id = ?';
    let params = [req.userId];
    
    if (date) {
      whereClause += ' AND entry_date = ?';
      params.push(date);
    }
    
    params.push(parseInt(limit));

    const entries = await query(`
      SELECT id, amount, entry_date, created_at
      FROM water_entries 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ?
    `, params);

    res.json({
      success: true,
      entries
    });

  } catch (error) {
    console.error('获取饮水记录错误:', error);
    res.status(500).json({ error: '获取饮水记录失败' });
  }
});

/**
 * 删除饮水记录
 * DELETE /api/water/entries/:id
 */
router.delete('/entries/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await query(
      'DELETE FROM water_entries WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '饮水记录不存在' });
    }

    res.json({
      success: true,
      message: '饮水记录删除成功'
    });

  } catch (error) {
    console.error('删除饮水记录错误:', error);
    res.status(500).json({ error: '删除饮水记录失败' });
  }
});

/**
 * 获取饮水统计
 * GET /api/water/stats?startDate=2024-01-01&endDate=2024-01-31
 */
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let whereClause = 'WHERE user_id = ?';
    let params = [req.userId];
    
    if (startDate && endDate) {
      whereClause += ' AND entry_date BETWEEN ? AND ?';
      params.push(startDate, endDate);
    } else if (startDate) {
      whereClause += ' AND entry_date >= ?';
      params.push(startDate);
    } else if (endDate) {
      whereClause += ' AND entry_date <= ?';
      params.push(endDate);
    }

    // 总体统计
    const totalStats = await query(`
      SELECT 
        COUNT(*) as total_entries,
        SUM(amount) as total_amount,
        AVG(amount) as avg_amount,
        MIN(amount) as min_amount,
        MAX(amount) as max_amount
      FROM water_entries 
      ${whereClause}
    `, params);

    // 按日期统计
    const dailyStats = await query(`
      SELECT 
        entry_date,
        COUNT(*) as entries_count,
        SUM(amount) as daily_amount
      FROM water_entries 
      ${whereClause}
      GROUP BY entry_date
      ORDER BY entry_date DESC
    `, params);

    // 获取用户目标
    const user = await query('SELECT daily_water_goal FROM users WHERE id = ?', [req.userId]);
    const dailyGoal = user[0]?.daily_water_goal || 2000;

    // 计算目标达成情况
    const goalAchievement = dailyStats.map(day => ({
      ...day,
      goal_achievement: Math.min((day.daily_amount / dailyGoal) * 100, 100),
      goal_reached: day.daily_amount >= dailyGoal
    }));

    const totalDays = dailyStats.length;
    const achievedDays = goalAchievement.filter(day => day.goal_reached).length;
    const achievementRate = totalDays > 0 ? Math.round((achievedDays / totalDays) * 100) : 0;

    res.json({
      success: true,
      stats: {
        total: totalStats[0],
        daily: goalAchievement,
        goal: {
          dailyGoal,
          achievementRate,
          achievedDays,
          totalDays
        }
      }
    });

  } catch (error) {
    console.error('获取饮水统计错误:', error);
    res.status(500).json({ error: '获取饮水统计失败' });
  }
});

/**
 * 获取饮水进度
 * GET /api/water/progress?date=2024-01-01
 */
router.get('/progress', authenticateToken, async (req, res) => {
  try {
    const { date = formatDate() } = req.query;
    
    // 获取当日饮水记录
    const entries = await query(`
      SELECT amount, created_at
      FROM water_entries 
      WHERE user_id = ? AND entry_date = ?
      ORDER BY created_at ASC
    `, [req.userId, date]);

    // 获取用户目标
    const user = await query('SELECT daily_water_goal FROM users WHERE id = ?', [req.userId]);
    const dailyGoal = user[0]?.daily_water_goal || 2000;

    // 计算总量和进度
    const totalAmount = entries.reduce((sum, entry) => sum + entry.amount, 0);
    const progress = Math.min((totalAmount / dailyGoal) * 100, 100);
    const remaining = Math.max(dailyGoal - totalAmount, 0);

    // 计算累积进度（用于图表显示）
    let cumulativeAmount = 0;
    const progressData = entries.map(entry => {
      cumulativeAmount += entry.amount;
      return {
        time: entry.created_at,
        amount: entry.amount,
        cumulative: cumulativeAmount,
        progress: Math.min((cumulativeAmount / dailyGoal) * 100, 100)
      };
    });

    res.json({
      success: true,
      progress: {
        date,
        totalAmount,
        dailyGoal,
        progress: Math.round(progress),
        remaining,
        isGoalReached: totalAmount >= dailyGoal,
        entries: entries.length,
        progressData
      }
    });

  } catch (error) {
    console.error('获取饮水进度错误:', error);
    res.status(500).json({ error: '获取饮水进度失败' });
  }
});

module.exports = router;