const express = require('express');
const { query, generateUUID, formatDate, formatDateTime } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validateFoodEntry, validateFoodSearch } = require('../middleware/validation');

const router = express.Router();

/**
 * 搜索食物数据库
 * GET /api/food/search?keyword=xxx&limit=20
 */
router.get('/search', authenticateToken, validateFoodSearch, async (req, res) => {
  try {
    const { keyword, limit = 20 } = req.query;
    
    // 记录搜索历史
    await query(`
      INSERT INTO search_history (user_id, search_keyword, search_count, last_searched_at, created_at)
      VALUES (?, ?, 1, ?, ?)
      ON DUPLICATE KEY UPDATE 
        search_count = search_count + 1,
        last_searched_at = ?
    `, [
      req.userId,
      keyword,
      formatDateTime(),
      formatDateTime(),
      formatDateTime()
    ]);

    // 搜索食物
    const foods = await query(`
      SELECT id, food_name, brand, calories, protein, carbs, fat, 
             fiber, sugar, sodium, category, image_url
      FROM food_database 
      WHERE (food_name LIKE ? OR brand LIKE ?) 
        AND is_verified = TRUE
      ORDER BY 
        CASE 
          WHEN food_name = ? THEN 1
          WHEN food_name LIKE ? THEN 2
          WHEN brand LIKE ? THEN 3
          ELSE 4
        END,
        food_name ASC
      LIMIT ?
    `, [
      `%${keyword}%`,
      `%${keyword}%`,
      keyword,
      `${keyword}%`,
      `%${keyword}%`,
      parseInt(limit)
    ]);

    res.json({
      success: true,
      foods,
      total: foods.length
    });

  } catch (error) {
    console.error('搜索食物错误:', error);
    res.status(500).json({ error: '搜索食物失败' });
  }
});

/**
 * 根据条形码查询食物
 * GET /api/food/barcode/:barcode
 */
router.get('/barcode/:barcode', authenticateToken, async (req, res) => {
  try {
    const { barcode } = req.params;
    
    const food = await query(`
      SELECT id, food_name, brand, barcode, calories, protein, carbs, fat,
             fiber, sugar, sodium, category, image_url
      FROM food_database 
      WHERE barcode = ? AND is_verified = TRUE
    `, [barcode]);

    if (food.length === 0) {
      return res.status(404).json({ 
        success: false,
        error: '未找到该条形码对应的食物' 
      });
    }

    res.json({
      success: true,
      food: food[0]
    });

  } catch (error) {
    console.error('条形码查询错误:', error);
    res.status(500).json({ error: '条形码查询失败' });
  }
});

/**
 * 获取热门食物
 * GET /api/food/popular?limit=20
 */
router.get('/popular', authenticateToken, async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    
    // 基于用户搜索历史和食物记录获取热门食物
    const popularFoods = await query(`
      SELECT f.id, f.food_name, f.brand, f.calories, f.protein, f.carbs, f.fat,
             f.fiber, f.sugar, f.sodium, f.category, f.image_url,
             COUNT(DISTINCT sh.user_id) as search_count,
             COUNT(DISTINCT fe.user_id) as usage_count
      FROM food_database f
      LEFT JOIN search_history sh ON f.food_name LIKE CONCAT('%', sh.search_keyword, '%')
      LEFT JOIN food_entries fe ON f.id = fe.food_database_id
      WHERE f.is_verified = TRUE
      GROUP BY f.id
      ORDER BY (search_count + usage_count * 2) DESC, f.food_name ASC
      LIMIT ?
    `, [parseInt(limit)]);

    res.json({
      success: true,
      foods: popularFoods
    });

  } catch (error) {
    console.error('获取热门食物错误:', error);
    res.status(500).json({ error: '获取热门食物失败' });
  }
});

/**
 * 获取用户搜索历史
 * GET /api/food/search-history?limit=10
 */
router.get('/search-history', authenticateToken, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const history = await query(`
      SELECT search_keyword, search_count, last_searched_at
      FROM search_history 
      WHERE user_id = ?
      ORDER BY last_searched_at DESC
      LIMIT ?
    `, [req.userId, parseInt(limit)]);

    res.json({
      success: true,
      history
    });

  } catch (error) {
    console.error('获取搜索历史错误:', error);
    res.status(500).json({ error: '获取搜索历史失败' });
  }
});

/**
 * 清除搜索历史
 * DELETE /api/food/search-history
 */
router.delete('/search-history', authenticateToken, async (req, res) => {
  try {
    await query('DELETE FROM search_history WHERE user_id = ?', [req.userId]);

    res.json({
      success: true,
      message: '搜索历史已清除'
    });

  } catch (error) {
    console.error('清除搜索历史错误:', error);
    res.status(500).json({ error: '清除搜索历史失败' });
  }
});

/**
 * 添加食物记录
 * POST /api/food/entries
 */
router.post('/entries', authenticateToken, validateFoodEntry, async (req, res) => {
  try {
    const {
      foodName,
      brand,
      quantity,
      unit,
      calories,
      protein,
      carbs,
      fat,
      fiber,
      sugar,
      sodium,
      mealType,
      imageUrl,
      recognitionMethod,
      foodDatabaseId,
      entryDate
    } = req.body;

    const entryId = generateUUID();
    const date = entryDate ? new Date(entryDate) : new Date();

    await query(`
      INSERT INTO food_entries (
        id, user_id, food_name, brand, quantity, unit, calories,
        protein, carbs, fat, fiber, sugar, sodium, meal_type,
        image_url, recognition_method, food_database_id, entry_date, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      entryId,
      req.userId,
      foodName,
      brand || null,
      quantity,
      unit || 'g',
      calories,
      protein || 0,
      carbs || 0,
      fat || 0,
      fiber || 0,
      sugar || 0,
      sodium || 0,
      mealType,
      imageUrl || null,
      recognitionMethod || 'manual',
      foodDatabaseId || null,
      formatDate(date),
      formatDateTime()
    ]);

    res.json({
      success: true,
      message: '食物记录添加成功',
      entryId
    });

  } catch (error) {
    console.error('添加食物记录错误:', error);
    res.status(500).json({ error: '添加食物记录失败' });
  }
});

/**
 * 获取用户食物记录
 * GET /api/food/entries?date=2024-01-01&mealType=breakfast
 */
router.get('/entries', authenticateToken, async (req, res) => {
  try {
    const { date, mealType, limit = 50 } = req.query;
    
    let whereClause = 'WHERE user_id = ?';
    let params = [req.userId];
    
    if (date) {
      whereClause += ' AND entry_date = ?';
      params.push(date);
    }
    
    if (mealType) {
      whereClause += ' AND meal_type = ?';
      params.push(mealType);
    }
    
    params.push(parseInt(limit));

    const entries = await query(`
      SELECT id, food_name, brand, quantity, unit, calories, protein, carbs, fat,
             fiber, sugar, sodium, meal_type, image_url, recognition_method,
             entry_date, created_at
      FROM food_entries 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ?
    `, params);

    res.json({
      success: true,
      entries
    });

  } catch (error) {
    console.error('获取食物记录错误:', error);
    res.status(500).json({ error: '获取食物记录失败' });
  }
});

/**
 * 删除食物记录
 * DELETE /api/food/entries/:id
 */
router.delete('/entries/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await query(
      'DELETE FROM food_entries WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '食物记录不存在' });
    }

    res.json({
      success: true,
      message: '食物记录删除成功'
    });

  } catch (error) {
    console.error('删除食物记录错误:', error);
    res.status(500).json({ error: '删除食物记录失败' });
  }
});

/**
 * 获取用户最近使用的食物
 * GET /api/food/recent?limit=10
 */
router.get('/recent', authenticateToken, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const recentFoods = await query(`
      SELECT food_name, brand, calories, protein, carbs, fat, unit, image_url,
             COUNT(*) as usage_count,
             MAX(created_at) as last_used
      FROM food_entries 
      WHERE user_id = ?
      GROUP BY food_name, brand
      ORDER BY last_used DESC
      LIMIT ?
    `, [req.userId, parseInt(limit)]);

    res.json({
      success: true,
      foods: recentFoods
    });

  } catch (error) {
    console.error('获取最近食物错误:', error);
    res.status(500).json({ error: '获取最近食物失败' });
  }
});

module.exports = router;