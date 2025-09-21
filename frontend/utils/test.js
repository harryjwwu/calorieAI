/**
 * 简单的测试工具类
 * 提供基本的测试断言和测试运行功能
 */
class TestUtil {
  constructor() {
    this.testResults = [];
    this.currentSuite = null;
  }

  /**
   * 断言相等
   */
  assertEqual(actual, expected, message = '') {
    const passed = actual === expected;
    this.recordResult({
      type: 'assertEqual',
      passed,
      actual,
      expected,
      message,
      suite: this.currentSuite
    });

    if (!passed) {
      console.error(`断言失败: ${message}`);
      console.error(`期望: ${expected}, 实际: ${actual}`);
    }

    return passed;
  }

  /**
   * 断言为真
   */
  assertTrue(value, message = '') {
    const passed = Boolean(value);
    this.recordResult({
      type: 'assertTrue',
      passed,
      value,
      message,
      suite: this.currentSuite
    });

    if (!passed) {
      console.error(`断言失败: ${message}`);
      console.error(`期望为真, 实际: ${value}`);
    }

    return passed;
  }

  /**
   * 断言为假
   */
  assertFalse(value, message = '') {
    const passed = !Boolean(value);
    this.recordResult({
      type: 'assertFalse',
      passed,
      value,
      message,
      suite: this.currentSuite
    });

    if (!passed) {
      console.error(`断言失败: ${message}`);
      console.error(`期望为假, 实际: ${value}`);
    }

    return passed;
  }

  /**
   * 断言不为空
   */
  assertNotNull(value, message = '') {
    const passed = value !== null && value !== undefined;
    this.recordResult({
      type: 'assertNotNull',
      passed,
      value,
      message,
      suite: this.currentSuite
    });

    if (!passed) {
      console.error(`断言失败: ${message}`);
      console.error(`期望不为空, 实际: ${value}`);
    }

    return passed;
  }

  /**
   * 断言抛出异常
   */
  assertThrows(fn, message = '') {
    let passed = false;
    let error = null;

    try {
      fn();
    } catch (e) {
      passed = true;
      error = e;
    }

    this.recordResult({
      type: 'assertThrows',
      passed,
      error,
      message,
      suite: this.currentSuite
    });

    if (!passed) {
      console.error(`断言失败: ${message}`);
      console.error('期望抛出异常，但没有异常被抛出');
    }

    return passed;
  }

  /**
   * 记录测试结果
   */
  recordResult(result) {
    result.timestamp = new Date().toISOString();
    this.testResults.push(result);

    if (result.passed) {
      console.log(`✓ ${result.message || result.type}`);
    } else {
      console.error(`✗ ${result.message || result.type}`);
    }
  }

  /**
   * 运行测试套件
   */
  describe(suiteName, testFn) {
    console.log(`\n=== ${suiteName} ===`);
    this.currentSuite = suiteName;
    
    try {
      testFn();
    } catch (error) {
      console.error(`测试套件 ${suiteName} 执行失败:`, error);
    }
    
    this.currentSuite = null;
  }

  /**
   * 运行单个测试
   */
  test(testName, testFn) {
    console.log(`\n--- ${testName} ---`);
    
    try {
      const result = testFn();
      
      // 支持异步测试
      if (result && typeof result.then === 'function') {
        return result.catch(error => {
          console.error(`异步测试 ${testName} 失败:`, error);
          this.recordResult({
            type: 'asyncTest',
            passed: false,
            error,
            message: testName,
            suite: this.currentSuite
          });
        });
      }
    } catch (error) {
      console.error(`测试 ${testName} 执行失败:`, error);
      this.recordResult({
        type: 'test',
        passed: false,
        error,
        message: testName,
        suite: this.currentSuite
      });
    }
  }

  /**
   * 获取测试统计
   */
  getStats() {
    const total = this.testResults.length;
    const passed = this.testResults.filter(r => r.passed).length;
    const failed = total - passed;

    return {
      total,
      passed,
      failed,
      passRate: total > 0 ? (passed / total * 100).toFixed(2) + '%' : '0%'
    };
  }

  /**
   * 打印测试报告
   */
  printReport() {
    const stats = this.getStats();
    
    console.log('\n=== 测试报告 ===');
    console.log(`总计: ${stats.total}`);
    console.log(`通过: ${stats.passed}`);
    console.log(`失败: ${stats.failed}`);
    console.log(`通过率: ${stats.passRate}`);

    if (stats.failed > 0) {
      console.log('\n失败的测试:');
      this.testResults
        .filter(r => !r.passed)
        .forEach(r => {
          console.log(`- ${r.suite || 'Unknown'}: ${r.message || r.type}`);
        });
    }
  }

  /**
   * 清空测试结果
   */
  clear() {
    this.testResults = [];
    this.currentSuite = null;
  }

  /**
   * 模拟微信API
   */
  mockWxApi() {
    if (typeof wx === 'undefined') {
      global.wx = {
        showToast: (options) => console.log('wx.showToast:', options),
        showModal: (options) => console.log('wx.showModal:', options),
        showLoading: (options) => console.log('wx.showLoading:', options),
        hideLoading: () => console.log('wx.hideLoading'),
        getSystemInfo: (options) => {
          options.success && options.success({
            model: 'test-device',
            system: 'iOS 14.0',
            windowWidth: 375,
            windowHeight: 812
          });
        },
        getNetworkType: (options) => {
          options.success && options.success({
            networkType: 'wifi'
          });
        },
        navigateTo: (options) => console.log('wx.navigateTo:', options.url),
        switchTab: (options) => console.log('wx.switchTab:', options.url),
        reLaunch: (options) => console.log('wx.reLaunch:', options.url)
      };
    }
  }
}

// 创建全局测试实例
const testUtil = new TestUtil();

// 导出常用方法
module.exports = testUtil;

// 全局方法
if (typeof global !== 'undefined') {
  global.describe = testUtil.describe.bind(testUtil);
  global.test = testUtil.test.bind(testUtil);
  global.assertEqual = testUtil.assertEqual.bind(testUtil);
  global.assertTrue = testUtil.assertTrue.bind(testUtil);
  global.assertFalse = testUtil.assertFalse.bind(testUtil);
  global.assertNotNull = testUtil.assertNotNull.bind(testUtil);
  global.assertThrows = testUtil.assertThrows.bind(testUtil);
}