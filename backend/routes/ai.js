const express = require('express');
const axios = require('axios');
const { query, generateUUID, formatDateTime } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

/**
 * 食物图片识别
 * POST /api/ai/recognize-food
 */
router.post('/recognize-food', authenticateToken, async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    
    if (!imageBase64) {
      return res.status(400).json({ error: '缺少图片数据' });
    }

    // 调用Gemini API
    const response = await axios.post(
      `${process.env.GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [
            {
              text: "请识别这张图片中的食物，并提供以下信息：食物名称、估计重量(克)、卡路里含量(以克为单位)、蛋白质、碳水化合物、脂肪含量。请用中文回答，格式为JSON。示例格式：{\"食物名称\":\"苹果\",\"重量\":150,\"卡路里\":78,\"蛋白质\":0.4,\"碳水化合物\":20.6,\"脂肪\":0.3}"
            },
            {
              inline_data: {
                mime_type: "image/jpeg",
                data: imageBase64
              }
            }
          ]
        }],
        generationConfig: {
          temperature: 0.4,
          topK: 32,
          topP: 1,
          maxOutputTokens: 4096,
        }
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    // 解析响应
    const aiResponse = response.data;
    if (!aiResponse.candidates || aiResponse.candidates.length === 0) {
      return res.status(500).json({ error: 'AI识别失败，请重试' });
    }

    const text = aiResponse.candidates[0].content.parts[0].text;
    
    // 尝试解析JSON
    let recognitionResult;
    try {
      // 提取JSON部分
      const jsonMatch = text.match(/\{[^}]+\}/);
      if (jsonMatch) {
        recognitionResult = JSON.parse(jsonMatch[0]);
      } else {
        // 如果没有JSON格式，尝试从文本中提取信息
        recognitionResult = extractInfoFromText(text);
      }
    } catch (parseError) {
      console.error('解析AI响应失败:', parseError);
      recognitionResult = extractInfoFromText(text);
    }

    // 标准化结果格式
    const standardizedResult = {
      foodName: recognitionResult.食物名称 || recognitionResult.name || '未知食物',
      quantity: parseInt(recognitionResult.重量 || recognitionResult.weight || 100),
      calories: parseInt(recognitionResult.卡路里 || recognitionResult.calories || 0),
      protein: parseFloat(recognitionResult.蛋白质 || recognitionResult.protein || 0),
      carbs: parseFloat(recognitionResult.碳水化合物 || recognitionResult.carbs || 0),
      fat: parseFloat(recognitionResult.脂肪 || recognitionResult.fat || 0),
      confidence: 0.8, // 默认置信度
      rawResponse: text
    };

    res.json({
      success: true,
      result: standardizedResult
    });

  } catch (error) {
    console.error('AI食物识别错误:', error);
    
    if (error.response?.status === 429) {
      return res.status(429).json({ error: 'API调用频率过高，请稍后重试' });
    }
    
    if (error.response?.status === 401) {
      return res.status(500).json({ error: 'AI服务配置错误' });
    }
    
    res.status(500).json({ error: 'AI识别服务暂时不可用，请稍后重试' });
  }
});

/**
 * 从文本中提取食物信息
 */
function extractInfoFromText(text) {
  const result = {};
  
  const patterns = {
    食物名称: /(?:食物名称|名称)[：:]\s*([^\n,，]+)/,
    重量: /(?:重量|估计重量)[：:]\s*(\d+)/,
    卡路里: /(?:卡路里|热量)[：:]\s*(\d+)/,
    蛋白质: /(?:蛋白质)[：:]\s*([\d.]+)/,
    碳水化合物: /(?:碳水化合物|碳水)[：:]\s*([\d.]+)/,
    脂肪: /(?:脂肪)[：:]\s*([\d.]+)/
  };

  for (const [key, pattern] of Object.entries(patterns)) {
    const match = text.match(pattern);
    if (match) {
      result[key] = match[1].trim();
    }
  }

  return result;
}

/**
 * 生成个性化建议
 * GET /api/ai/recommendations
 */
router.get('/recommendations', authenticateToken, async (req, res) => {
  try {
    // 获取用户信息
    const user = await query('SELECT * FROM users WHERE id = ?', [req.userId]);
    if (user.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const userInfo = user[0];
    
    // 获取今日统计
    const today = new Date().toISOString().split('T')[0];
    const todayStats = await getTodayStats(req.userId, today);
    
    // 获取最近7天统计
    const weeklyStats = await getWeeklyStats(req.userId);
    
    // 生成建议
    const recommendations = generateRecommendations(userInfo, todayStats, weeklyStats);
    
    // 保存建议到数据库
    for (const rec of recommendations) {
      await query(`
        INSERT INTO ai_recommendations (
          id, user_id, recommendation_type, title, content, priority, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        generateUUID(),
        req.userId,
        rec.type,
        rec.title,
        rec.content,
        rec.priority,
        formatDateTime()
      ]);
    }

    res.json({
      success: true,
      recommendations
    });

  } catch (error) {
    console.error('生成AI建议错误:', error);
    res.status(500).json({ error: '生成建议失败' });
  }
});

/**
 * 获取今日统计数据
 */
async function getTodayStats(userId, date) {
  const [foodStats, exerciseStats, waterStats] = await Promise.all([
    query(`
      SELECT SUM(calories) as calories, SUM(protein) as protein, 
             SUM(carbs) as carbs, SUM(fat) as fat, COUNT(*) as count
      FROM food_entries WHERE user_id = ? AND entry_date = ?
    `, [userId, date]),
    
    query(`
      SELECT SUM(calories_burned) as calories_burned, SUM(duration) as duration, COUNT(*) as count
      FROM exercise_entries WHERE user_id = ? AND entry_date = ?
    `, [userId, date]),
    
    query(`
      SELECT SUM(amount) as amount, COUNT(*) as count
      FROM water_entries WHERE user_id = ? AND entry_date = ?
    `, [userId, date])
  ]);

  return {
    food: foodStats[0] || { calories: 0, protein: 0, carbs: 0, fat: 0, count: 0 },
    exercise: exerciseStats[0] || { calories_burned: 0, duration: 0, count: 0 },
    water: waterStats[0] || { amount: 0, count: 0 }
  };
}

/**
 * 获取周统计数据
 */
async function getWeeklyStats(userId) {
  const startDate = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const endDate = new Date().toISOString().split('T')[0];

  const [foodStats, exerciseStats, waterStats] = await Promise.all([
    query(`
      SELECT AVG(daily_calories) as avg_calories, AVG(daily_protein) as avg_protein,
             AVG(daily_carbs) as avg_carbs, AVG(daily_fat) as avg_fat
      FROM (
        SELECT entry_date, SUM(calories) as daily_calories, SUM(protein) as daily_protein,
               SUM(carbs) as daily_carbs, SUM(fat) as daily_fat
        FROM food_entries 
        WHERE user_id = ? AND entry_date BETWEEN ? AND ?
        GROUP BY entry_date
      ) daily_stats
    `, [userId, startDate, endDate]),
    
    query(`
      SELECT AVG(daily_burned) as avg_calories_burned, AVG(daily_duration) as avg_duration
      FROM (
        SELECT entry_date, SUM(calories_burned) as daily_burned, SUM(duration) as daily_duration
        FROM exercise_entries 
        WHERE user_id = ? AND entry_date BETWEEN ? AND ?
        GROUP BY entry_date
      ) daily_stats
    `, [userId, startDate, endDate]),
    
    query(`
      SELECT AVG(daily_amount) as avg_amount
      FROM (
        SELECT entry_date, SUM(amount) as daily_amount
        FROM water_entries 
        WHERE user_id = ? AND entry_date BETWEEN ? AND ?
        GROUP BY entry_date
      ) daily_stats
    `, [userId, startDate, endDate])
  ]);

  return {
    food: foodStats[0] || { avg_calories: 0, avg_protein: 0, avg_carbs: 0, avg_fat: 0 },
    exercise: exerciseStats[0] || { avg_calories_burned: 0, avg_duration: 0 },
    water: waterStats[0] || { avg_amount: 0 }
  };
}

/**
 * 生成个性化建议
 */
function generateRecommendations(user, todayStats, weeklyStats) {
  const recommendations = [];
  
  // 营养平衡建议
  const foodCalories = todayStats.food.calories || 0;
  const calorieGoal = user.daily_calorie_goal;
  
  if (foodCalories === 0) {
    recommendations.push({
      type: 'nutrition',
      title: '开始记录今日饮食',
      content: '记录您的第一餐，开始健康生活的第一步！',
      priority: 10
    });
  } else if (foodCalories < calorieGoal * 0.5) {
    recommendations.push({
      type: 'calorie',
      title: '卡路里摄入不足',
      content: `今日已摄入${foodCalories}g，仅达到目标的${Math.round((foodCalories / calorieGoal) * 100)}%。建议增加营养密度高的食物。`,
      priority: 9
    });
  } else if (foodCalories > calorieGoal * 1.2) {
    recommendations.push({
      type: 'calorie',
      title: '卡路里摄入过多',
      content: `今日已摄入${foodCalories}g，超出目标${Math.round(((foodCalories - calorieGoal) / calorieGoal) * 100)}%。建议增加运动或选择低卡食物。`,
      priority: 8
    });
  }

  // 运动建议
  const exerciseCalories = todayStats.exercise.calories_burned || 0;
  if (exerciseCalories === 0) {
    recommendations.push({
      type: 'exercise',
      title: '今日还未运动',
      content: '建议进行30分钟中等强度运动，如快走或游泳，有助于健康和卡路里平衡。',
      priority: 7
    });
  }

  // 饮水建议
  const waterAmount = todayStats.water.amount || 0;
  const waterGoal = user.daily_water_goal;
  const waterPercentage = (waterAmount / waterGoal) * 100;
  
  if (waterPercentage < 50) {
    recommendations.push({
      type: 'water',
      title: '饮水量不足',
      content: `今日已饮水${waterAmount}ml，仅达到目标的${Math.round(waterPercentage)}%。建议每小时饮水100-200ml。`,
      priority: 8
    });
  } else if (waterPercentage >= 80 && waterPercentage < 100) {
    recommendations.push({
      type: 'water',
      title: '即将完成饮水目标',
      content: `还需饮水${waterGoal - waterAmount}ml即可完成今日目标。加油！`,
      priority: 6
    });
  }

  // 营养素比例建议
  if (foodCalories > 0) {
    const proteinPercentage = (todayStats.food.protein * 4 / foodCalories) * 100;
    const carbsPercentage = (todayStats.food.carbs * 4 / foodCalories) * 100;
    const fatPercentage = (todayStats.food.fat * 9 / foodCalories) * 100;

    if (proteinPercentage < 15) {
      recommendations.push({
        type: 'nutrition',
        title: '增加蛋白质摄入',
        content: `当前蛋白质占比${Math.round(proteinPercentage)}%，建议增加至15-25%。推荐：鸡胸肉、鱼类、豆类。`,
        priority: 8
      });
    }

    if (carbsPercentage > 65) {
      recommendations.push({
        type: 'nutrition',
        title: '适当减少碳水摄入',
        content: `当前碳水占比${Math.round(carbsPercentage)}%，建议控制在45-65%。可选择复合碳水化合物。`,
        priority: 7
      });
    }
  }

  // 按优先级排序并返回前5个
  return recommendations
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 5);
}

/**
 * 标记建议为已读
 * PUT /api/ai/recommendations/:id/read
 */
router.put('/recommendations/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await query(`
      UPDATE ai_recommendations 
      SET is_read = TRUE, read_at = ?
      WHERE id = ? AND user_id = ?
    `, [formatDateTime(), id, req.userId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '建议不存在' });
    }

    res.json({
      success: true,
      message: '建议已标记为已读'
    });

  } catch (error) {
    console.error('标记建议已读错误:', error);
    res.status(500).json({ error: '操作失败' });
  }
});

module.exports = router;