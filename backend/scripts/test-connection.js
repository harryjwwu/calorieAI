#!/usr/bin/env node

/**
 * 数据库连接测试脚本
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function testConnection() {
  let connection;
  
  try {
    console.log('🔍 测试数据库连接...');
    
    // 连接配置
    const config = {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      charset: 'utf8mb4'
    };
    
    console.log('连接配置:', {
      host: config.host,
      port: config.port,
      user: config.user,
      password: '***'
    });
    
    // 创建连接
    connection = await mysql.createConnection(config);
    console.log('✅ 成功连接到 MySQL 服务器');
    
    // 测试查询
    const [rows] = await connection.query('SELECT VERSION() as version');
    console.log('✅ MySQL 版本:', rows[0].version);
    
    // 检查数据库是否存在
    const dbName = process.env.DB_NAME || 'cal_ai_db';
    const [databases] = await connection.query(`SHOW DATABASES LIKE '${dbName}'`);
    
    if (databases.length > 0) {
      console.log(`✅ 数据库 ${dbName} 已存在`);
      
      // 选择数据库并检查表
      await connection.query(`USE ${dbName}`);
      const [tables] = await connection.query('SHOW TABLES');
      
      if (tables.length > 0) {
        console.log('✅ 数据库表:');
        tables.forEach(table => {
          console.log(`   - ${Object.values(table)[0]}`);
        });
      } else {
        console.log('⚠️  数据库中没有表，请运行初始化脚本');
      }
    } else {
      console.log(`⚠️  数据库 ${dbName} 不存在，请运行初始化脚本`);
    }
    
    console.log('🎉 数据库连接测试完成！');
    
  } catch (error) {
    console.error('❌ 数据库连接失败:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('💡 请检查用户名和密码是否正确');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('💡 请检查 MySQL 服务是否启动');
    } else if (error.code === 'ENOTFOUND') {
      console.error('💡 请检查数据库主机地址是否正确');
    }
    
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  testConnection();
}

module.exports = testConnection;