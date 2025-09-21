#!/usr/bin/env node

/**
 * Cal AI 后端 API 测试脚本
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

// 测试配置
const testConfig = {
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json'
  }
};

// 测试结果
let testResults = {
  passed: 0,
  failed: 0,
  total: 0
};

// 测试函数
async function runTest(name, testFn) {
  testResults.total++;
  console.log(`\n🧪 测试: ${name}`);
  
  try {
    await testFn();
    testResults.passed++;
    console.log(`✅ 通过: ${name}`);
  } catch (error) {
    testResults.failed++;
    console.log(`❌ 失败: ${name}`);
    console.log(`   错误: ${error.message}`);
  }
}

// 1. 测试健康检查
async function testHealthCheck() {
  const response = await axios.get(`${BASE_URL}/health`, testConfig);
  
  if (response.status !== 200) {
    throw new Error(`期望状态码 200，实际 ${response.status}`);
  }
  
  if (!response.data.status || response.data.status !== 'ok') {
    throw new Error('健康检查响应格式错误');
  }
  
  console.log(`   响应: ${JSON.stringify(response.data)}`);
}

// 2. 测试详细健康检查
async function testDetailedHealthCheck() {
  const response = await axios.get(`${BASE_URL}/api/health`, testConfig);
  
  if (response.status !== 200) {
    throw new Error(`期望状态码 200，实际 ${response.status}`);
  }
  
  if (!response.data.success || !response.data.data) {
    throw new Error('详细健康检查响应格式错误');
  }
  
  console.log(`   内存使用: ${Math.round(response.data.data.memory.heapUsed / 1024 / 1024)}MB`);
  console.log(`   运行时间: ${Math.round(response.data.data.uptime)}秒`);
}

// 3. 测试404处理
async function test404Handling() {
  try {
    await axios.get(`${BASE_URL}/api/nonexistent`, testConfig);
    throw new Error('应该返回404错误');
  } catch (error) {
    if (error.response && error.response.status === 404) {
      console.log(`   正确返回404: ${error.response.data.error}`);
    } else {
      throw error;
    }
  }
}

// 4. 测试认证保护
async function testAuthProtection() {
  try {
    await axios.get(`${BASE_URL}/api/users/profile`, testConfig);
    throw new Error('应该返回认证错误');
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log(`   正确返回认证错误: ${error.response.data.error}`);
    } else {
      throw error;
    }
  }
}

// 5. 测试CORS
async function testCORS() {
  const response = await axios.options(`${BASE_URL}/api/health`, {
    ...testConfig,
    headers: {
      ...testConfig.headers,
      'Origin': 'http://localhost:8080',
      'Access-Control-Request-Method': 'GET'
    }
  });
  
  console.log(`   CORS预检请求状态: ${response.status}`);
}

// 6. 测试数据库连接
async function testDatabaseConnection() {
  // 通过健康检查间接测试数据库连接
  const response = await axios.get(`${BASE_URL}/api/health`, testConfig);
  
  if (!response.data.success) {
    throw new Error('数据库连接可能有问题');
  }
  
  console.log(`   数据库连接: 正常`);
}

// 7. 测试请求体大小限制
async function testRequestSizeLimit() {
  const largeData = {
    data: 'x'.repeat(1000) // 1KB数据，应该正常
  };
  
  try {
    const response = await axios.post(`${BASE_URL}/api/auth/wx-login`, largeData, testConfig);
    // 期望返回验证错误，而不是请求体过大错误
    console.log(`   请求体处理: 正常 (状态: ${response.status || '验证错误'})`);
  } catch (error) {
    if (error.response && error.response.status === 400) {
      console.log(`   请求体处理: 正常 (验证错误)`);
    } else {
      throw error;
    }
  }
}

// 主测试函数
async function runAllTests() {
  console.log('🚀 开始 Cal AI 后端 API 测试');
  console.log(`📡 测试目标: ${BASE_URL}`);
  console.log('=' .repeat(50));
  
  // 运行所有测试
  await runTest('基础健康检查', testHealthCheck);
  await runTest('详细健康检查', testDetailedHealthCheck);
  await runTest('404错误处理', test404Handling);
  await runTest('认证保护', testAuthProtection);
  await runTest('CORS支持', testCORS);
  await runTest('数据库连接', testDatabaseConnection);
  await runTest('请求体大小限制', testRequestSizeLimit);
  
  // 输出测试结果
  console.log('\n' + '=' .repeat(50));
  console.log('📊 测试结果汇总:');
  console.log(`✅ 通过: ${testResults.passed}/${testResults.total}`);
  console.log(`❌ 失败: ${testResults.failed}/${testResults.total}`);
  console.log(`📈 成功率: ${Math.round(testResults.passed / testResults.total * 100)}%`);
  
  if (testResults.failed === 0) {
    console.log('\n🎉 所有测试通过！后端API运行正常！');
  } else {
    console.log('\n⚠️  部分测试失败，请检查相关功能');
  }
  
  console.log('\n💡 下一步建议:');
  console.log('1. 在微信开发者工具中测试前端连接');
  console.log('2. 测试具体的业务功能');
  console.log('3. 检查数据库数据是否正确');
}

// 运行测试
if (require.main === module) {
  runAllTests().catch(error => {
    console.error('\n💥 测试运行失败:', error.message);
    process.exit(1);
  });
}

module.exports = { runAllTests };