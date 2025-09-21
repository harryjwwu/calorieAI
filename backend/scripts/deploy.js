const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 开始部署Cal AI后端服务...');

try {
  // 检查环境变量
  if (!fs.existsSync('.env')) {
    console.error('❌ 未找到.env文件，请先配置环境变量');
    process.exit(1);
  }

  // 安装依赖
  console.log('📦 安装依赖包...');
  execSync('npm install --production', { stdio: 'inherit' });

  // 初始化数据库
  console.log('🗄️ 初始化数据库...');
  execSync('npm run init-db', { stdio: 'inherit' });

  // 创建上传目录
  const uploadsDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('📁 创建上传目录');
  }

  // 设置生产环境
  process.env.NODE_ENV = 'production';

  console.log('✅ 部署完成！');
  console.log('💡 使用 npm start 启动生产服务器');

} catch (error) {
  console.error('❌ 部署失败:', error.message);
  process.exit(1);
}