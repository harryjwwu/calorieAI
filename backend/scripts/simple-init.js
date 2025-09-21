#!/usr/bin/env node

/**
 * 简化的数据库初始化脚本
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function simpleInit() {
  let connection;
  
  try {
    console.log('🚀 开始初始化数据库...');
    
    // 连接到 MySQL 服务器
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      charset: 'utf8mb4',
      multipleStatements: true
    });
    
    console.log('✅ 成功连接到 MySQL 服务器');
    
    // 创建数据库
    const dbName = process.env.DB_NAME || 'cal_ai_db';
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ 数据库 ${dbName} 创建成功`);
    
    // 选择数据库
    await connection.query(`USE ${dbName}`);
    
    // 创建用户表
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        wechat_openid VARCHAR(100) NOT NULL UNIQUE COMMENT '微信OpenID',
        wechat_unionid VARCHAR(100) NULL COMMENT '微信UnionID',
        nick_name VARCHAR(100) NOT NULL COMMENT '用户昵称',
        avatar_url VARCHAR(500) NULL COMMENT '头像URL',
        gender ENUM('male', 'female', 'unknown') DEFAULT 'unknown' COMMENT '性别',
        age TINYINT UNSIGNED NULL COMMENT '年龄',
        height DECIMAL(5,2) NULL COMMENT '身高(cm)',
        weight DECIMAL(5,2) NULL COMMENT '体重(kg)',
        activity_level ENUM('sedentary', 'light', 'moderate', 'active', 'very_active') DEFAULT 'moderate' COMMENT '活动水平',
        daily_calorie_goal INT UNSIGNED DEFAULT 2000 COMMENT '每日卡路里目标',
        daily_protein_goal INT UNSIGNED DEFAULT 120 COMMENT '每日蛋白质目标(g)',
        daily_carb_goal INT UNSIGNED DEFAULT 250 COMMENT '每日碳水化合物目标(g)',
        daily_fat_goal INT UNSIGNED DEFAULT 70 COMMENT '每日脂肪目标(g)',
        daily_water_goal INT UNSIGNED DEFAULT 2000 COMMENT '每日饮水目标(ml)',
        timezone VARCHAR(50) DEFAULT 'Asia/Shanghai' COMMENT '时区',
        is_active TINYINT(1) DEFAULT 1 COMMENT '是否激活',
        last_login_at DATETIME NULL COMMENT '最后登录时间',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表'
    `);
    console.log('✅ 用户表创建成功');
    
    // 创建食物数据库表
    await connection.query(`
      CREATE TABLE IF NOT EXISTS food_database (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(200) NOT NULL COMMENT '食物名称',
        name_en VARCHAR(200) NULL COMMENT '英文名称',
        brand VARCHAR(100) NULL COMMENT '品牌',
        barcode VARCHAR(50) NULL COMMENT '条形码',
        category VARCHAR(100) NOT NULL COMMENT '食物分类',
        subcategory VARCHAR(100) NULL COMMENT '子分类',
        calories DECIMAL(8,2) NOT NULL COMMENT '卡路里(kcal/100g)',
        protein DECIMAL(8,2) DEFAULT 0 COMMENT '蛋白质(g/100g)',
        carbohydrates DECIMAL(8,2) DEFAULT 0 COMMENT '碳水化合物(g/100g)',
        fat DECIMAL(8,2) DEFAULT 0 COMMENT '脂肪(g/100g)',
        fiber DECIMAL(8,2) DEFAULT 0 COMMENT '膳食纤维(g/100g)',
        sugar DECIMAL(8,2) DEFAULT 0 COMMENT '糖分(g/100g)',
        sodium DECIMAL(8,2) DEFAULT 0 COMMENT '钠(mg/100g)',
        cholesterol DECIMAL(8,2) DEFAULT 0 COMMENT '胆固醇(mg/100g)',
        vitamin_a DECIMAL(8,2) DEFAULT 0 COMMENT '维生素A(μg/100g)',
        vitamin_c DECIMAL(8,2) DEFAULT 0 COMMENT '维生素C(mg/100g)',
        calcium DECIMAL(8,2) DEFAULT 0 COMMENT '钙(mg/100g)',
        iron DECIMAL(8,2) DEFAULT 0 COMMENT '铁(mg/100g)',
        serving_size VARCHAR(50) DEFAULT '100g' COMMENT '标准份量',
        serving_unit VARCHAR(20) DEFAULT 'g' COMMENT '份量单位',
        image_url VARCHAR(500) NULL COMMENT '食物图片URL',
        description TEXT NULL COMMENT '食物描述',
        is_verified TINYINT(1) DEFAULT 0 COMMENT '是否已验证',
        is_active TINYINT(1) DEFAULT 1 COMMENT '是否激活',
        source VARCHAR(100) DEFAULT 'manual' COMMENT '数据来源',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='食物数据库表'
    `);
    console.log('✅ 食物数据库表创建成功');
    
    // 创建食物记录表
    await connection.query(`
      CREATE TABLE IF NOT EXISTS food_entries (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
        food_id INT UNSIGNED NULL COMMENT '食物ID',
        food_name VARCHAR(200) NOT NULL COMMENT '食物名称',
        serving_size DECIMAL(8,2) NOT NULL DEFAULT 1 COMMENT '份量大小',
        serving_unit VARCHAR(20) DEFAULT 'g' COMMENT '份量单位',
        calories DECIMAL(8,2) NOT NULL COMMENT '实际卡路里',
        protein DECIMAL(8,2) DEFAULT 0 COMMENT '实际蛋白质(g)',
        carbohydrates DECIMAL(8,2) DEFAULT 0 COMMENT '实际碳水化合物(g)',
        fat DECIMAL(8,2) DEFAULT 0 COMMENT '实际脂肪(g)',
        fiber DECIMAL(8,2) DEFAULT 0 COMMENT '实际膳食纤维(g)',
        meal_type ENUM('breakfast', 'lunch', 'dinner', 'snack') NOT NULL COMMENT '餐次类型',
        consumed_at DATETIME NOT NULL COMMENT '摄入时间',
        image_url VARCHAR(500) NULL COMMENT '食物图片URL',
        notes TEXT NULL COMMENT '备注',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (food_id) REFERENCES food_database(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='食物记录表'
    `);
    console.log('✅ 食物记录表创建成功');
    
    // 创建运动类型表
    await connection.query(`
      CREATE TABLE IF NOT EXISTS exercise_types (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL COMMENT '运动名称',
        name_en VARCHAR(100) NULL COMMENT '英文名称',
        category VARCHAR(50) NOT NULL COMMENT '运动分类',
        met_value DECIMAL(4,2) NOT NULL COMMENT 'MET值(代谢当量)',
        calories_per_minute_per_kg DECIMAL(6,4) NOT NULL COMMENT '每分钟每公斤消耗卡路里',
        description TEXT NULL COMMENT '运动描述',
        icon_url VARCHAR(500) NULL COMMENT '图标URL',
        is_active TINYINT(1) DEFAULT 1 COMMENT '是否激活',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='运动类型表'
    `);
    console.log('✅ 运动类型表创建成功');
    
    // 创建运动记录表
    await connection.query(`
      CREATE TABLE IF NOT EXISTS exercise_entries (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
        exercise_type_id INT UNSIGNED NOT NULL COMMENT '运动类型ID',
        exercise_name VARCHAR(100) NOT NULL COMMENT '运动名称',
        duration INT UNSIGNED NOT NULL COMMENT '运动时长(分钟)',
        intensity ENUM('low', 'moderate', 'high') DEFAULT 'moderate' COMMENT '运动强度',
        calories_burned DECIMAL(8,2) NOT NULL COMMENT '消耗卡路里',
        exercised_at DATETIME NOT NULL COMMENT '运动时间',
        notes TEXT NULL COMMENT '备注',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (exercise_type_id) REFERENCES exercise_types(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='运动记录表'
    `);
    console.log('✅ 运动记录表创建成功');
    
    // 创建饮水记录表
    await connection.query(`
      CREATE TABLE IF NOT EXISTS water_entries (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
        amount INT UNSIGNED NOT NULL COMMENT '饮水量(ml)',
        drink_type ENUM('water', 'tea', 'coffee', 'juice', 'milk', 'other') DEFAULT 'water' COMMENT '饮品类型',
        temperature ENUM('cold', 'room', 'warm', 'hot') DEFAULT 'room' COMMENT '温度',
        consumed_at DATETIME NOT NULL COMMENT '饮用时间',
        notes VARCHAR(200) NULL COMMENT '备注',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='饮水记录表'
    `);
    console.log('✅ 饮水记录表创建成功');
    
    // 创建体重记录表
    await connection.query(`
      CREATE TABLE IF NOT EXISTS weight_entries (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
        weight DECIMAL(5,2) NOT NULL COMMENT '体重(kg)',
        body_fat_percentage DECIMAL(4,2) NULL COMMENT '体脂率(%)',
        muscle_mass DECIMAL(5,2) NULL COMMENT '肌肉量(kg)',
        measured_at DATETIME NOT NULL COMMENT '测量时间',
        notes VARCHAR(200) NULL COMMENT '备注',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='体重记录表'
    `);
    console.log('✅ 体重记录表创建成功');
    
    // 创建搜索历史表
    await connection.query(`
      CREATE TABLE IF NOT EXISTS search_history (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
        search_type ENUM('food', 'exercise') NOT NULL COMMENT '搜索类型',
        search_query VARCHAR(200) NOT NULL COMMENT '搜索关键词',
        result_count INT UNSIGNED DEFAULT 0 COMMENT '结果数量',
        searched_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '搜索时间',
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='搜索历史表'
    `);
    console.log('✅ 搜索历史表创建成功');
    
    // 创建AI建议表
    await connection.query(`
      CREATE TABLE IF NOT EXISTS ai_recommendations (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
        recommendation_type ENUM('nutrition', 'exercise', 'general') NOT NULL COMMENT '建议类型',
        title VARCHAR(200) NOT NULL COMMENT '建议标题',
        content TEXT NOT NULL COMMENT '建议内容',
        priority ENUM('low', 'medium', 'high') DEFAULT 'medium' COMMENT '优先级',
        is_read TINYINT(1) DEFAULT 0 COMMENT '是否已读',
        is_dismissed TINYINT(1) DEFAULT 0 COMMENT '是否已忽略',
        valid_until DATETIME NULL COMMENT '有效期至',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI建议表'
    `);
    console.log('✅ AI建议表创建成功');
    
    // 创建用户设置表
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user_settings (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
        setting_key VARCHAR(100) NOT NULL COMMENT '设置键',
        setting_value TEXT NOT NULL COMMENT '设置值',
        setting_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string' COMMENT '设置类型',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY uk_user_settings_user_key (user_id, setting_key)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户设置表'
    `);
    console.log('✅ 用户设置表创建成功');
    
    // 创建索引
    console.log('🔧 创建索引...');
    
    try {
      await connection.query('CREATE INDEX idx_users_wechat_openid ON users(wechat_openid)');
      await connection.query('CREATE INDEX idx_users_created_at ON users(created_at)');
      await connection.query('CREATE INDEX idx_food_name ON food_database(name)');
      await connection.query('CREATE INDEX idx_food_category ON food_database(category)');
      await connection.query('CREATE INDEX idx_food_entries_user_date ON food_entries(user_id, consumed_at)');
      await connection.query('CREATE INDEX idx_exercise_entries_user_date ON exercise_entries(user_id, exercised_at)');
      await connection.query('CREATE INDEX idx_water_entries_user_date ON water_entries(user_id, consumed_at)');
      console.log('✅ 索引创建成功');
    } catch (error) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('⚠️  索引已存在，跳过创建');
      } else {
        console.warn('⚠️  索引创建警告:', error.message);
      }
    }
    
    // 验证表创建
    const [tables] = await connection.query('SHOW TABLES');
    console.log('✅ 数据库表创建完成:');
    tables.forEach(table => {
      console.log(`   - ${Object.values(table)[0]}`);
    });
    
    console.log('🎉 数据库初始化完成！');
    
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  simpleInit();
}

module.exports = simpleInit;