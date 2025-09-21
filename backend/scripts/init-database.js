#!/usr/bin/env node

/**
 * 数据库初始化脚本
 * 用于创建数据库和表结构
 */

const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

async function initDatabase() {
  let connection;

  try {
    console.log('🚀 开始初始化数据库...');

    // 连接到 MySQL 服务器（不指定数据库）
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      charset: 'utf8mb4'
    });

    console.log('✅ 成功连接到 MySQL 服务器');

    // 创建数据库
    const dbName = process.env.DB_NAME || 'cal_ai_db';
    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${dbName} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ 数据库 ${dbName} 创建成功`);

    // 选择数据库
    await connection.execute(`USE ${dbName}`);

    // 读取并执行 schema.sql
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schemaSQL = await fs.readFile(schemaPath, 'utf8');

    // 分割 SQL 语句并执行
    const statements = schemaSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--') && !stmt.startsWith('/*'));

    for (const statement of statements) {
      if (statement.toLowerCase().includes('create database') ||
        statement.toLowerCase().includes('use ')) {
        continue; // 跳过数据库创建和使用语句，因为我们已经处理了
      }

      try {
        // 使用 query 而不是 execute 来避免预处理语句问题
        await connection.query(statement);
        console.log('✅ 执行 SQL 语句成功');
      } catch (error) {
        if (error.code === 'ER_TABLE_EXISTS_ERROR') {
          console.log('⚠️  表已存在，跳过创建');
        } else {
          console.error('SQL 语句执行失败:', statement.substring(0, 100) + '...');
          throw error;
        }
      }
    }

    // 检查是否需要执行种子数据
    const seedPath = path.join(__dirname, '../database/seed.sql');
    try {
      const seedSQL = await fs.readFile(seedPath, 'utf8');
      const seedStatements = seedSQL
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

      console.log('🌱 开始插入种子数据...');
      for (const statement of seedStatements) {
        try {
          await connection.query(statement);
        } catch (error) {
          if (error.code === 'ER_DUP_ENTRY') {
            console.log('⚠️  数据已存在，跳过插入');
          } else {
            console.warn('⚠️  种子数据插入警告:', error.message);
          }
        }
      }
      console.log('✅ 种子数据插入完成');
    } catch (error) {
      console.log('ℹ️  未找到种子数据文件，跳过');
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
  initDatabase();
}

module.exports = initDatabase;