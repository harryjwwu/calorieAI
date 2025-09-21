#!/usr/bin/env node

/**
 * 数据库状态检查脚本
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkDatabase() {
  let connection;
  
  try {
    console.log('🔍 检查数据库状态...');
    
    // 连接到数据库
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'cal_ai_db',
      charset: 'utf8mb4'
    });
    
    console.log('✅ 成功连接到数据库');
    
    // 检查表结构
    const [tables] = await connection.query('SHOW TABLES');
    console.log('\n📋 数据库表列表:');
    
    for (const table of tables) {
      const tableName = Object.values(table)[0];
      const [count] = await connection.query(`SELECT COUNT(*) as count FROM ${tableName}`);
      const [columns] = await connection.query(`SHOW COLUMNS FROM ${tableName}`);
      
      console.log(`\n📊 ${tableName}:`);
      console.log(`   记录数: ${count[0].count}`);
      console.log(`   字段数: ${columns.length}`);
      
      if (count[0].count > 0) {
        console.log('   主要字段:');
        columns.slice(0, 5).forEach(col => {
          console.log(`     - ${col.Field} (${col.Type})`);
        });
        if (columns.length > 5) {
          console.log(`     ... 还有 ${columns.length - 5} 个字段`);
        }
      }
    }
    
    // 检查外键关系
    console.log('\n🔗 外键关系检查:');
    const [foreignKeys] = await connection.query(`
      SELECT 
        TABLE_NAME,
        COLUMN_NAME,
        REFERENCED_TABLE_NAME,
        REFERENCED_COLUMN_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
      WHERE REFERENCED_TABLE_SCHEMA = ? 
        AND REFERENCED_TABLE_NAME IS NOT NULL
    `, [process.env.DB_NAME || 'cal_ai_db']);
    
    if (foreignKeys.length > 0) {
      foreignKeys.forEach(fk => {
        console.log(`   ${fk.TABLE_NAME}.${fk.COLUMN_NAME} -> ${fk.REFERENCED_TABLE_NAME}.${fk.REFERENCED_COLUMN_NAME}`);
      });
    } else {
      console.log('   未找到外键关系');
    }
    
    // 检查索引
    console.log('\n📇 索引检查:');
    const [indexes] = await connection.query(`
      SELECT 
        TABLE_NAME,
        INDEX_NAME,
        COLUMN_NAME,
        NON_UNIQUE
      FROM INFORMATION_SCHEMA.STATISTICS 
      WHERE TABLE_SCHEMA = ?
        AND INDEX_NAME != 'PRIMARY'
      ORDER BY TABLE_NAME, INDEX_NAME
    `, [process.env.DB_NAME || 'cal_ai_db']);
    
    if (indexes.length > 0) {
      let currentTable = '';
      let currentIndex = '';
      indexes.forEach(idx => {
        if (idx.TABLE_NAME !== currentTable) {
          currentTable = idx.TABLE_NAME;
          console.log(`   ${currentTable}:`);
        }
        if (idx.INDEX_NAME !== currentIndex) {
          currentIndex = idx.INDEX_NAME;
          const uniqueText = idx.NON_UNIQUE === 0 ? ' (UNIQUE)' : '';
          console.log(`     - ${idx.INDEX_NAME}${uniqueText}: ${idx.COLUMN_NAME}`);
        } else {
          console.log(`       + ${idx.COLUMN_NAME}`);
        }
      });
    } else {
      console.log('   未找到自定义索引');
    }
    
    // 数据完整性检查
    console.log('\n🔍 数据完整性检查:');
    
    // 检查用户表
    const [userCheck] = await connection.query(`
      SELECT 
        COUNT(*) as total_users,
        COUNT(DISTINCT wechat_openid) as unique_openids
      FROM users
    `);
    
    if (userCheck[0].total_users === userCheck[0].unique_openids) {
      console.log('   ✅ 用户表: OpenID 唯一性正常');
    } else {
      console.log('   ❌ 用户表: 发现重复的 OpenID');
    }
    
    // 检查食物记录的外键完整性
    const [foodEntryCheck] = await connection.query(`
      SELECT COUNT(*) as orphaned_entries
      FROM food_entries fe
      LEFT JOIN users u ON fe.user_id = u.id
      WHERE u.id IS NULL
    `);
    
    if (foodEntryCheck[0].orphaned_entries === 0) {
      console.log('   ✅ 食物记录: 用户外键完整性正常');
    } else {
      console.log(`   ❌ 食物记录: 发现 ${foodEntryCheck[0].orphaned_entries} 条孤立记录`);
    }
    
    // 检查运动记录的外键完整性
    const [exerciseEntryCheck] = await connection.query(`
      SELECT COUNT(*) as orphaned_entries
      FROM exercise_entries ee
      LEFT JOIN users u ON ee.user_id = u.id
      WHERE u.id IS NULL
    `);
    
    if (exerciseEntryCheck[0].orphaned_entries === 0) {
      console.log('   ✅ 运动记录: 用户外键完整性正常');
    } else {
      console.log(`   ❌ 运动记录: 发现 ${exerciseEntryCheck[0].orphaned_entries} 条孤立记录`);
    }
    
    console.log('\n🎉 数据库状态检查完成！');
    
  } catch (error) {
    console.error('❌ 数据库检查失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  checkDatabase();
}

module.exports = checkDatabase;