const express = require('express');
const { query, generateUUID, formatDate, formatDateTime } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validateExerciseEntry } = require('../middleware/validation');

const router = express.Router();

/**
 * 添加运动记录
 * POST /api/exercise/entries
 */
router.post('/entries', authenticateToken, validateExerciseEntry, async (req, res) => {
  try {
    const {
      exerciseName,
      duration,
      caloriesBurned,
      intensity,
      entryDate
    } = req.body;

    const entryId = generateUUID();
    const date = entryDate ? new Date(entryDate) : new Date();

    await query(`
      INSERT INTO exercise_entries (
        id, user_id, exercise_name, duration, calories_burned, 
        intensity, entry_date, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      entryId,
      req.userId,
      exerciseName,
      duration,
      caloriesBurned,
      intensity,
      formatDate(date),
      formatDateTime()
    ]);

    res.json({
      success: true,
      message: '运动记录添加成功',
      entryId
    });

  } catch (error) {
    console.error('添加运动记录错误:', error);
    res.status(500).json({ error: '添加运动记录失败' });
  }
});

/**
 * 获取运动记录
 * GET /api/exercise/entries?date=2024-01-01&limit=50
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
      SELECT id, exercise_name, duration, calories_burned, intensity,
             entry_date, created_at
      FROM exercise_entries 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ?
    `, params);

    res.json({
      success: true,
      entries
    });

  } catch (error) {
    console.error('获取运动记录错误:', error);
    res.status(500).json({ error: '获取运动记录失败' });
  }
});

/**
 * 删除运动记录
 * DELETE /api/exercise/entries/:id
 */
router.delete('/entries/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await query(
      'DELETE FROM exercise_entries WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '运动记录不存在' });
    }

    res.json({
      success: true,
      message: '运动记录删除成功'
    });

  } catch (error) {
    console.error('删除运动记录错误:', error);
    res.status(500).json({ error: '删除运动记录失败' });
  }
});

/**
 * 计算运动消耗卡路里
 * POST /api/exercise/calculate-calories
 */
router.post('/calculate-calories', authenticateToken, async (req, res) => {
  try {
    const { exerciseName, duration, intensity = 'moderate' } = req.body;
    
    // 获取用户体重
    const user = await query('SELECT weight FROM users WHERE id = ?', [req.userId]);
    const weight = user[0]?.weight || 70; // 默认70kg

    // MET值表 (代谢当量)
    const metValues = {
      '跑步': { low: 6, moderate: 8, high: 12 },
      '快走': { low: 3, moderate: 4, high: 5 },
      '游泳': { low: 4, moderate: 6, high: 10 },
      '骑自行车': { low: 4, moderate: 6, high: 8 },
      '跳绳': { low: 8, moderate: 10, high: 12 },
      '举重': { low: 3, moderate: 5, high: 6 },
      '俯卧撑': { low: 3, moderate: 4, high: 5 },
      '仰卧起坐': { low: 3, moderate: 4, high: 5 },
      '篮球': { low: 6, moderate: 8, high: 10 },
      '足球': { low: 7, moderate: 9, high: 11 },
      '网球': { low: 5, moderate: 7, high: 9 },
      '羽毛球': { low: 4, moderate: 6, high: 8 },
      '瑜伽': { low: 2, moderate: 3, high: 4 },
      '太极': { low: 2, moderate: 3, high: 4 },
      '舞蹈': { low: 3, moderate: 5, high: 7 }
    };

    const met = metValues[exerciseName]?.[intensity] || 4; // 默认MET值
    
    // 卡路里消耗公式: MET × 体重(kg) × 时间(小时)
    const hours = duration / 60;
    const caloriesBurned = Math.round(met * weight * hours);

    res.json({
      success: true,
      calculation: {
        exerciseName,
        duration,
        intensity,
        weight,
        met,
        caloriesBurned
      }
    });

  } catch (error) {
    console.error('计算运动卡路里错误:', error);
    res.status(500).json({ error: '计算运动卡路里失败' });
  }
});

/**
 * 获取运动统计
 * GET /api/exercise/stats?startDate=2024-01-01&endDate=2024-01-31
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
        COUNT(*) as total_sessions,
        SUM(duration) as total_duration,
        SUM(calories_burned) as total_calories_burned,
        AVG(duration) as avg_duration,
        AVG(calories_burned) as avg_calories_burned
      FROM exercise_entries 
      ${whereClause}
    `, params);

    // 按运动类型统计
    const exerciseTypeStats = await query(`
      SELECT 
        exercise_name,
        COUNT(*) as sessions,
        SUM(duration) as total_duration,
        SUM(calories_burned) as total_calories_burned,
        AVG(duration) as avg_duration
      FROM exercise_entries 
      ${whereClause}
      GROUP BY exercise_name
      ORDER BY total_calories_burned DESC
    `, params);

    // 按强度统计
    const intensityStats = await query(`
      SELECT 
        intensity,
        COUNT(*) as sessions,
        SUM(duration) as total_duration,
        SUM(calories_burned) as total_calories_burned
      FROM exercise_entries 
      ${whereClause}
      GROUP BY intensity
    `, params);

    res.json({
      success: true,
      stats: {
        total: totalStats[0],
        byExerciseType: exerciseTypeStats,
        byIntensity: intensityStats
      }
    });

  } catch (error) {
    console.error('获取运动统计错误:', error);
    res.status(500).json({ error: '获取运动统计失败' });
  }
});

module.exports = router;