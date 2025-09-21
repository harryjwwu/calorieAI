#!/usr/bin/env node

/**
 * 种子数据插入脚本
 */

const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

async function seedData() {
  let connection;
  
  try {
    console.log('🌱 开始插入种子数据...');
    
    // 连接到数据库
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'cal_ai_db',
      charset: 'utf8mb4',
      multipleStatements: true
    });
    
    console.log('✅ 成功连接到数据库');
    
    // 读取种子数据文件
    const seedPath = path.join(__dirname, '../database/seed.sql');
    const seedSQL = await fs.readFile(seedPath, 'utf8');
    
    // 执行种子数据
    await connection.query(seedSQL);
    console.log('✅ 种子数据插入成功');
    
    // 验证数据插入
    const [exerciseTypes] = await connection.query('SELECT COUNT(*) as count FROM exercise_types');
    const [foodDatabase] = await connection.query('SELECT COUNT(*) as count FROM food_database');
    const [users] = await connection.query('SELECT COUNT(*) as count FROM users');
    
    console.log('📊 数据统计:');
    console.log(`   - 运动类型: ${exerciseTypes[0].count} 条`);
    console.log(`   - 食物数据: ${foodDatabase[0].count} 条`);
    console.log(`   - 用户数据: ${users[0].count} 条`);
    
    console.log('🎉 种子数据插入完成！');
    
  } catch (error) {
    console.error('❌ 种子数据插入失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  seedData();
}

module.exports = seedData;