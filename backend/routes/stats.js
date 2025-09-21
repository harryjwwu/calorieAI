const express = require('express');
const { query, formatDate } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

/**
 * 获取每日统计
 * GET /api/stats/daily?date=2024-01-01
 */
router.get('/daily', authenticateToken, async (req, res) => {
  try {
    const { date = formatDate() } = req.query;
    
    // 获取食物摄入统计
    const foodStats = await query(`
      SELECT 
        COUNT(*) as entry_count,
        SUM(calories) as total_calories,
        SUM(protein) as total_protein,
        SUM(carbs) as total_carbs,
        SUM(fat) as total_fat,
        SUM(fiber) as total_fiber,
        SUM(sugar) as total_sugar,
        SUM(sodium) as total_sodium
      FROM food_entries 
      WHERE user_id = ? AND entry_date = ?
    `, [req.userId, date]);

    // 按餐次统计
    const mealStats = await query(`
      SELECT 
        meal_type,
        COUNT(*) as entry_count,
        SUM(calories) as calories,
        SUM(protein) as protein,
        SUM(carbs) as carbs,
        SUM(fat) as fat
      FROM food_entries 
      WHERE user_id = ? AND entry_date = ?
      GROUP BY meal_type
    `, [req.userId, date]);

    // 获取运动统计
    const exerciseStats = await query(`
      SELECT 
        COUNT(*) as session_count,
        SUM(duration) as total_duration,
        SUM(calories_burned) as total_calories_burned
      FROM exercise_entries 
      WHERE user_id = ? AND entry_date = ?
    `, [req.userId, date]);

    // 获取饮水统计
    const waterStats = await query(`
      SELECT 
        COUNT(*) as entry_count,
        SUM(amount) as total_amount
      FROM water_entries 
      WHERE user_id = ? AND entry_date = ?
    `, [req.userId, date]);

    // 获取用户目标
    const user = await query(`
      SELECT daily_calorie_goal, daily_water_goal 
      FROM users WHERE id = ?
    `, [req.userId]);

    const goals = user[0] || { daily_calorie_goal: 2000, daily_water_goal: 2000 };

    // 计算净卡路里
    const foodCalories = foodStats[0].total_calories || 0;
    const burnedCalories = exerciseStats[0].total_calories_burned || 0;
    const netCalories = foodCalories - burnedCalories;

    // 计算进度百分比
    const calorieProgress = Math.min((foodCalories / goals.daily_calorie_goal) * 100, 100);
    const waterProgress = Math.min(((waterStats[0].total_amount || 0) / goals.daily_water_goal) * 100, 100);

    res.json({
      success: true,
      stats: {
        date,
        food: {
          ...foodStats[0],
          total_calories: foodCalories,
          total_protein: foodStats[0].total_protein || 0,
          total_carbs: foodStats[0].total_carbs || 0,
          total_fat: foodStats[0].total_fat || 0,
          total_fiber: foodStats[0].total_fiber || 0,
          total_sugar: foodStats[0].total_sugar || 0,
          total_sodium: foodStats[0].total_sodium || 0,
          by_meal: mealStats
        },
        exercise: {
          ...exerciseStats[0],
          total_calories_burned: burnedCalories,
          total_duration: exerciseStats[0].total_duration || 0
        },
        water: {
          ...waterStats[0],
          total_amount: waterStats[0].total_amount || 0
        },
        summary: {
          net_calories: netCalories,
          calorie_progress: Math.round(calorieProgress),
          water_progress: Math.round(waterProgress),
          goals
        }
      }
    });

  } catch (error) {
    console.error('获取每日统计错误:', error);
    res.status(500).json({ error: '获取每日统计失败' });
  }
});

/**
 * 获取周统计
 * GET /api/stats/weekly?startDate=2024-01-01
 */
router.get('/weekly', authenticateToken, async (req, res) => {
  try {
    const startDate = req.query.startDate || formatDate(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000));
    const endDate = formatDate();

    // 按日期统计
    const dailyStats = await query(`
      SELECT 
        DATE(fe.entry_date) as date,
        COALESCE(SUM(fe.calories), 0) as food_calories,
        COALESCE(SUM(fe.protein), 0) as food_protein,
        COALESCE(SUM(fe.carbs), 0) as food_carbs,
        COALESCE(SUM(fe.fat), 0) as food_fat,
        COALESCE(ee.exercise_calories, 0) as exercise_calories,
        COALESCE(ee.exercise_duration, 0) as exercise_duration,
        COALESCE(we.water_amount, 0) as water_amount
      FROM (
        SELECT DISTINCT entry_date 
        FROM food_entries 
        WHERE user_id = ? AND entry_date BETWEEN ? AND ?
        UNION
        SELECT DISTINCT entry_date 
        FROM exercise_entries 
        WHERE user_id = ? AND entry_date BETWEEN ? AND ?
        UNION
        SELECT DISTINCT entry_date 
        FROM water_entries 
        WHERE user_id = ? AND entry_date BETWEEN ? AND ?
      ) dates
      LEFT JOIN food_entries fe ON dates.entry_date = fe.entry_date AND fe.user_id = ?
      LEFT JOIN (
        SELECT entry_date, SUM(calories_burned) as exercise_calories, SUM(duration) as exercise_duration
        FROM exercise_entries 
        WHERE user_id = ? AND entry_date BETWEEN ? AND ?
        GROUP BY entry_date
      ) ee ON dates.entry_date = ee.entry_date
      LEFT JOIN (
        SELECT entry_date, SUM(amount) as water_amount
        FROM water_entries 
        WHERE user_id = ? AND entry_date BETWEEN ? AND ?
        GROUP BY entry_date
      ) we ON dates.entry_date = we.entry_date
      GROUP BY dates.entry_date
      ORDER BY dates.entry_date
    `, [
      req.userId, startDate, endDate,
      req.userId, startDate, endDate,
      req.userId, startDate, endDate,
      req.userId,
      req.userId, startDate, endDate,
      req.userId, startDate, endDate
    ]);

    // 计算周汇总
    const weeklyTotals = dailyStats.reduce((totals, day) => ({
      total_food_calories: totals.total_food_calories + (day.food_calories || 0),
      total_exercise_calories: totals.total_exercise_calories + (day.exercise_calories || 0),
      total_water_amount: totals.total_water_amount + (day.water_amount || 0),
      total_protein: totals.total_protein + (day.food_protein || 0),
      total_carbs: totals.total_carbs + (day.food_carbs || 0),
      total_fat: totals.total_fat + (day.food_fat || 0),
      days_count: totals.days_count + 1
    }), {
      total_food_calories: 0,
      total_exercise_calories: 0,
      total_water_amount: 0,
      total_protein: 0,
      total_carbs: 0,
      total_fat: 0,
      days_count: 0
    });

    // 计算平均值
    const averages = {
      avg_food_calories: Math.round(weeklyTotals.total_food_calories / Math.max(weeklyTotals.days_count, 1)),
      avg_exercise_calories: Math.round(weeklyTotals.total_exercise_calories / Math.max(weeklyTotals.days_count, 1)),
      avg_water_amount: Math.round(weeklyTotals.total_water_amount / Math.max(weeklyTotals.days_count, 1)),
      avg_protein: Math.round(weeklyTotals.total_protein / Math.max(weeklyTotals.days_count, 1) * 10) / 10,
      avg_carbs: Math.round(weeklyTotals.total_carbs / Math.max(weeklyTotals.days_count, 1) * 10) / 10,
      avg_fat: Math.round(weeklyTotals.total_fat / Math.max(weeklyTotals.days_count, 1) * 10) / 10
    };

    res.json({
      success: true,
      stats: {
        period: 'weekly',
        start_date: startDate,
        end_date: endDate,
        daily_stats: dailyStats,
        totals: weeklyTotals,
        averages
      }
    });

  } catch (error) {
    console.error('获取周统计错误:', error);
    res.status(500).json({ error: '获取周统计失败' });
  }
});

/**
 * 获取月统计
 * GET /api/stats/monthly?year=2024&month=1
 */
router.get('/monthly', authenticateToken, async (req, res) => {
  try {
    const year = req.query.year || new Date().getFullYear();
    const month = req.query.month || (new Date().getMonth() + 1);
    
    const startDate = `${year}-${month.toString().padStart(2, '0')}-01`;
    const endDate = new Date(year, month, 0).toISOString().split('T')[0]; // 月末日期

    // 获取月度统计数据（复用周统计逻辑）
    const monthlyData = await query(`
      SELECT 
        DATE(fe.entry_date) as date,
        COALESCE(SUM(fe.calories), 0) as food_calories,
        COALESCE(SUM(fe.protein), 0) as food_protein,
        COALESCE(SUM(fe.carbs), 0) as food_carbs,
        COALESCE(SUM(fe.fat), 0) as food_fat,
        COALESCE(ee.exercise_calories, 0) as exercise_calories,
        COALESCE(we.water_amount, 0) as water_amount
      FROM (
        SELECT DISTINCT entry_date 
        FROM food_entries 
        WHERE user_id = ? AND entry_date BETWEEN ? AND ?
        UNION
        SELECT DISTINCT entry_date 
        FROM exercise_entries 
        WHERE user_id = ? AND entry_date BETWEEN ? AND ?
        UNION
        SELECT DISTINCT entry_date 
        FROM water_entries 
        WHERE user_id = ? AND entry_date BETWEEN ? AND ?
      ) dates
      LEFT JOIN food_entries fe ON dates.entry_date = fe.entry_date AND fe.user_id = ?
      LEFT JOIN (
        SELECT entry_date, SUM(calories_burned) as exercise_calories
        FROM exercise_entries 
        WHERE user_id = ? AND entry_date BETWEEN ? AND ?
        GROUP BY entry_date
      ) ee ON dates.entry_date = ee.entry_date
      LEFT JOIN (
        SELECT entry_date, SUM(amount) as water_amount
        FROM water_entries 
        WHERE user_id = ? AND entry_date BETWEEN ? AND ?
        GROUP BY entry_date
      ) we ON dates.entry_date = we.entry_date
      GROUP BY dates.entry_date
      ORDER BY dates.entry_date
    `, [
      req.userId, startDate, endDate,
      req.userId, startDate, endDate,
      req.userId, startDate, endDate,
      req.userId,
      req.userId, startDate, endDate,
      req.userId, startDate, endDate
    ]);

    // 按周分组
    const weeklyGroups = {};
    monthlyData.forEach(day => {
      const date = new Date(day.date);
      const weekNumber = Math.ceil(date.getDate() / 7);
      if (!weeklyGroups[weekNumber]) {
        weeklyGroups[weekNumber] = [];
      }
      weeklyGroups[weekNumber].push(day);
    });

    res.json({
      success: true,
      stats: {
        period: 'monthly',
        year: parseInt(year),
        month: parseInt(month),
        start_date: startDate,
        end_date: endDate,
        daily_stats: monthlyData,
        weekly_groups: weeklyGroups
      }
    });

  } catch (error) {
    console.error('获取月统计错误:', error);
    res.status(500).json({ error: '获取月统计失败' });
  }
});

/**
 * 获取营养趋势分析
 * GET /api/stats/nutrition-trends?days=7
 */
router.get('/nutrition-trends', authenticateToken, async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const startDate = formatDate(new Date(Date.now() - (days - 1) * 24 * 60 * 60 * 1000));
    const endDate = formatDate();

    // 获取营养趋势数据
    const nutritionData = await query(`
      SELECT 
        entry_date,
        SUM(calories) as daily_calories,
        SUM(protein) as daily_protein,
        SUM(carbs) as daily_carbs,
        SUM(fat) as daily_fat,
        SUM(fiber) as daily_fiber,
        SUM(sugar) as daily_sugar,
        SUM(sodium) as daily_sodium
      FROM food_entries 
      WHERE user_id = ? AND entry_date BETWEEN ? AND ?
      GROUP BY entry_date
      ORDER BY entry_date
    `, [req.userId, startDate, endDate]);

    // 计算平均值和趋势
    const totals = nutritionData.reduce((acc, day) => ({
      calories: acc.calories + (day.daily_calories || 0),
      protein: acc.protein + (day.daily_protein || 0),
      carbs: acc.carbs + (day.daily_carbs || 0),
      fat: acc.fat + (day.daily_fat || 0),
      fiber: acc.fiber + (day.daily_fiber || 0),
      sugar: acc.sugar + (day.daily_sugar || 0),
      sodium: acc.sodium + (day.daily_sodium || 0)
    }), { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0 });

    const dayCount = nutritionData.length || 1;
    const averages = {
      avg_calories: Math.round(totals.calories / dayCount),
      avg_protein: Math.round(totals.protein / dayCount * 10) / 10,
      avg_carbs: Math.round(totals.carbs / dayCount * 10) / 10,
      avg_fat: Math.round(totals.fat / dayCount * 10) / 10,
      avg_fiber: Math.round(totals.fiber / dayCount * 10) / 10,
      avg_sugar: Math.round(totals.sugar / dayCount * 10) / 10,
      avg_sodium: Math.round(totals.sodium / dayCount)
    };

    // 计算营养素比例
    const totalCalories = totals.calories || 1;
    const macroPercentages = {
      protein_percentage: Math.round((totals.protein * 4 / totalCalories) * 100),
      carbs_percentage: Math.round((totals.carbs * 4 / totalCalories) * 100),
      fat_percentage: Math.round((totals.fat * 9 / totalCalories) * 100)
    };

    res.json({
      success: true,
      trends: {
        period: `${days} days`,
        start_date: startDate,
        end_date: endDate,
        daily_data: nutritionData,
        averages,
        totals,
        macro_percentages: macroPercentages
      }
    });

  } catch (error) {
    console.error('获取营养趋势错误:', error);
    res.status(500).json({ error: '获取营养趋势失败' });
  }
});

module.exports = router;