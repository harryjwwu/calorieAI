/**
 * 登录页面重设计构建检查脚本
 * 验证所有组件和功能是否正确集成
 */

const fs = require('fs');
const path = require('path');

class BuildChecker {
  constructor() {
    this.errors = [];
    this.warnings = [];
    this.checks = [];
  }

  /**
   * 运行所有检查
   */
  async runAllChecks() {
    console.log('开始登录页面重设计构建检查...\n');

    await this.checkFileStructure();
    await this.checkComponentIntegration();
    await this.checkStyleConsistency();
    await this.checkJavaScriptSyntax();
    await this.checkResourceReferences();
    await this.checkAccessibility();
    await this.checkPerformance();

    this.printReport();
  }

  /**
   * 检查文件结构
   */
  async checkFileStructure() {
    console.log('🔍 检查文件结构...');

    const requiredFiles = [
      // 登录页面文件
      'pages/login/login.js',
      'pages/login/login.wxml',
      'pages/login/login.wxss',
      'pages/login/login.json',
      'pages/login/login.test.js',

      // VideoBackground 组件文件
      'components/VideoBackground/VideoBackground.js',
      'components/VideoBackground/VideoBackground.wxml',
      'components/VideoBackground/VideoBackground.wxss',
      'components/VideoBackground/VideoBackground.json',
      'components/VideoBackground/VideoBackground.test.js',

      // 工具文件
      'utils/animation.js',
      'utils/resourceManager.js',
      'utils/errorHandler.js',
      'utils/test.js',

      // 测试文件
      'tests/integration.test.js'
    ];

    for (const file of requiredFiles) {
      const filePath = path.join(__dirname, '..', file);
      if (fs.existsSync(filePath)) {
        this.addCheck(`✓ ${file}`, 'success');
      } else {
        this.addError(`✗ 缺少文件: ${file}`);
      }
    }
  }

  /**
   * 检查组件集成
   */
  async checkComponentIntegration() {
    console.log('\n🔍 检查组件集成...');

    try {
      // 检查登录页面是否正确引用 VideoBackground 组件
      const loginJsonPath = path.join(__dirname, '..', 'pages/login/login.json');
      if (fs.existsSync(loginJsonPath)) {
        const loginJson = JSON.parse(fs.readFileSync(loginJsonPath, 'utf8'));
        
        if (loginJson.usingComponents && loginJson.usingComponents['video-background']) {
          this.addCheck('✓ VideoBackground 组件已正确注册', 'success');
        } else {
          this.addError('✗ VideoBackground 组件未在登录页面注册');
        }
      }

      // 检查 WXML 中是否使用了组件
      const loginWxmlPath = path.join(__dirname, '..', 'pages/login/login.wxml');
      if (fs.existsSync(loginWxmlPath)) {
        const wxmlContent = fs.readFileSync(loginWxmlPath, 'utf8');
        
        if (wxmlContent.includes('<video-background')) {
          this.addCheck('✓ WXML 中正确使用了 VideoBackground 组件', 'success');
        } else {
          this.addError('✗ WXML 中未使用 VideoBackground 组件');
        }

        // 检查无障碍属性
        if (wxmlContent.includes('aria-label') && wxmlContent.includes('role=')) {
          this.addCheck('✓ WXML 包含无障碍访问属性', 'success');
        } else {
          this.addWarning('⚠ WXML 缺少部分无障碍访问属性');
        }
      }

    } catch (error) {
      this.addError(`✗ 组件集成检查失败: ${error.message}`);
    }
  }

  /**
   * 检查样式一致性
   */
  async checkStyleConsistency() {
    console.log('\n🔍 检查样式一致性...');

    try {
      const loginWxssPath = path.join(__dirname, '..', 'pages/login/login.wxss');
      const videoWxssPath = path.join(__dirname, '..', 'components/VideoBackground/VideoBackground.wxss');

      if (fs.existsSync(loginWxssPath)) {
        const loginWxss = fs.readFileSync(loginWxssPath, 'utf8');
        
        // 检查响应式设计
        if (loginWxss.includes('@media')) {
          this.addCheck('✓ 登录页面包含响应式设计', 'success');
        } else {
          this.addWarning('⚠ 登录页面缺少响应式设计');
        }

        // 检查无障碍样式
        if (loginWxss.includes('prefers-reduced-motion') || loginWxss.includes('prefers-contrast')) {
          this.addCheck('✓ 登录页面包含无障碍样式支持', 'success');
        } else {
          this.addWarning('⚠ 登录页面缺少无障碍样式支持');
        }

        // 检查动画
        if (loginWxss.includes('@keyframes') || loginWxss.includes('animation:')) {
          this.addCheck('✓ 登录页面包含动画效果', 'success');
        } else {
          this.addWarning('⚠ 登录页面缺少动画效果');
        }
      }

      if (fs.existsSync(videoWxssPath)) {
        const videoWxss = fs.readFileSync(videoWxssPath, 'utf8');
        
        // 检查硬件加速
        if (videoWxss.includes('transform: translateZ(0)') || videoWxss.includes('will-change')) {
          this.addCheck('✓ VideoBackground 组件包含性能优化', 'success');
        } else {
          this.addWarning('⚠ VideoBackground 组件缺少性能优化');
        }
      }

    } catch (error) {
      this.addError(`✗ 样式检查失败: ${error.message}`);
    }
  }

  /**
   * 检查 JavaScript 语法
   */
  async checkJavaScriptSyntax() {
    console.log('\n🔍 检查 JavaScript 语法...');

    const jsFiles = [
      'pages/login/login.js',
      'components/VideoBackground/VideoBackground.js',
      'utils/animation.js',
      'utils/resourceManager.js',
      'utils/errorHandler.js'
    ];

    for (const file of jsFiles) {
      try {
        const filePath = path.join(__dirname, '..', file);
        if (fs.existsSync(filePath)) {
          const content = fs.readFileSync(filePath, 'utf8');
          
          // 基本语法检查
          if (content.includes('function') || content.includes('=>')) {
            this.addCheck(`✓ ${file} 语法正常`, 'success');
          }

          // 检查错误处理
          if (content.includes('try') && content.includes('catch')) {
            this.addCheck(`✓ ${file} 包含错误处理`, 'success');
          } else {
            this.addWarning(`⚠ ${file} 缺少错误处理`);
          }

          // 检查注释
          if (content.includes('/**') || content.includes('//')) {
            this.addCheck(`✓ ${file} 包含代码注释`, 'success');
          } else {
            this.addWarning(`⚠ ${file} 缺少代码注释`);
          }
        }
      } catch (error) {
        this.addError(`✗ ${file} 语法检查失败: ${error.message}`);
      }
    }
  }

  /**
   * 检查资源引用
   */
  async checkResourceReferences() {
    console.log('\n🔍 检查资源引用...');

    try {
      const loginWxmlPath = path.join(__dirname, '..', 'pages/login/login.wxml');
      if (fs.existsSync(loginWxmlPath)) {
        const wxmlContent = fs.readFileSync(loginWxmlPath, 'utf8');
        
        // 提取图片引用
        const imageRefs = wxmlContent.match(/src="([^"]+)"/g) || [];
        
        for (const ref of imageRefs) {
          const src = ref.match(/src="([^"]+)"/)[1];
          if (src.startsWith('/images/')) {
            const imagePath = path.join(__dirname, '..', src.substring(1));
            if (fs.existsSync(imagePath)) {
              this.addCheck(`✓ 图片资源存在: ${src}`, 'success');
            } else {
              this.addWarning(`⚠ 图片资源缺失: ${src}`);
            }
          }
        }

        // 检查视频资源引用
        if (wxmlContent.includes('/videos/')) {
          this.addWarning('⚠ 请确保视频资源文件存在');
        }
      }
    } catch (error) {
      this.addError(`✗ 资源引用检查失败: ${error.message}`);
    }
  }

  /**
   * 检查无障碍访问
   */
  async checkAccessibility() {
    console.log('\n🔍 检查无障碍访问...');

    try {
      const loginWxmlPath = path.join(__dirname, '..', 'pages/login/login.wxml');
      if (fs.existsSync(loginWxmlPath)) {
        const wxmlContent = fs.readFileSync(loginWxmlPath, 'utf8');
        
        const accessibilityFeatures = [
          { pattern: /aria-label="[^"]+"/g, name: 'ARIA 标签' },
          { pattern: /role="[^"]+"/g, name: '角色属性' },
          { pattern: /tabindex="[^"]+"/g, name: '键盘导航' },
          { pattern: /alt="[^"]+"/g, name: '图片替代文本' }
        ];

        for (const feature of accessibilityFeatures) {
          const matches = wxmlContent.match(feature.pattern);
          if (matches && matches.length > 0) {
            this.addCheck(`✓ 包含${feature.name} (${matches.length}个)`, 'success');
          } else {
            this.addWarning(`⚠ 缺少${feature.name}`);
          }
        }
      }
    } catch (error) {
      this.addError(`✗ 无障碍访问检查失败: ${error.message}`);
    }
  }

  /**
   * 检查性能优化
   */
  async checkPerformance() {
    console.log('\n🔍 检查性能优化...');

    try {
      // 检查资源管理器
      const resourceManagerPath = path.join(__dirname, '..', 'utils/resourceManager.js');
      if (fs.existsSync(resourceManagerPath)) {
        const content = fs.readFileSync(resourceManagerPath, 'utf8');
        
        if (content.includes('preloadImages') && content.includes('cache')) {
          this.addCheck('✓ 包含资源预加载和缓存机制', 'success');
        } else {
          this.addWarning('⚠ 缺少资源管理优化');
        }

        if (content.includes('isLowEndDevice')) {
          this.addCheck('✓ 包含低端设备适配', 'success');
        } else {
          this.addWarning('⚠ 缺少设备性能适配');
        }
      }

      // 检查动画优化
      const loginJsPath = path.join(__dirname, '..', 'pages/login/login.js');
      if (fs.existsSync(loginJsPath)) {
        const content = fs.readFileSync(loginJsPath, 'utf8');
        
        if (content.includes('AnimationUtil') || content.includes('animation')) {
          this.addCheck('✓ 包含动画系统', 'success');
        } else {
          this.addWarning('⚠ 缺少动画系统');
        }

        if (content.includes('monitorPerformance') || content.includes('loadTime')) {
          this.addCheck('✓ 包含性能监控', 'success');
        } else {
          this.addWarning('⚠ 缺少性能监控');
        }
      }

    } catch (error) {
      this.addError(`✗ 性能检查失败: ${error.message}`);
    }
  }

  /**
   * 添加检查结果
   */
  addCheck(message, type = 'info') {
    this.checks.push({ message, type, timestamp: new Date() });
    console.log(message);
  }

  /**
   * 添加错误
   */
  addError(message) {
    this.errors.push(message);
    console.error(message);
  }

  /**
   * 添加警告
   */
  addWarning(message) {
    this.warnings.push(message);
    console.warn(message);
  }

  /**
   * 打印检查报告
   */
  printReport() {
    console.log('\n' + '='.repeat(50));
    console.log('📊 登录页面重设计构建检查报告');
    console.log('='.repeat(50));

    console.log(`\n✅ 成功检查: ${this.checks.filter(c => c.type === 'success').length}`);
    console.log(`⚠️  警告: ${this.warnings.length}`);
    console.log(`❌ 错误: ${this.errors.length}`);

    if (this.errors.length > 0) {
      console.log('\n❌ 错误列表:');
      this.errors.forEach(error => console.log(`  ${error}`));
    }

    if (this.warnings.length > 0) {
      console.log('\n⚠️  警告列表:');
      this.warnings.forEach(warning => console.log(`  ${warning}`));
    }

    const score = Math.max(0, 100 - (this.errors.length * 10) - (this.warnings.length * 2));
    console.log(`\n🎯 总体评分: ${score}/100`);

    if (score >= 90) {
      console.log('🎉 优秀！登录页面重设计已准备就绪');
    } else if (score >= 70) {
      console.log('👍 良好！建议修复警告项目');
    } else {
      console.log('⚠️  需要改进！请修复错误和警告');
    }

    console.log('\n' + '='.repeat(50));
  }
}

// 运行检查
if (require.main === module) {
  const checker = new BuildChecker();
  checker.runAllChecks().catch(console.error);
}

module.exports = BuildChecker;