const { spawn } = require('child_process');
const path = require('path');

console.log('🔄 启动开发环境...');

// 设置环境变量
process.env.NODE_ENV = 'development';

// 启动nodemon
const nodemon = spawn('nodemon', ['server.js'], {
  cwd: path.join(__dirname, '..'),
  stdio: 'inherit',
  env: { ...process.env }
});

nodemon.on('close', (code) => {
  console.log(`开发服务器退出，代码: ${code}`);
});

nodemon.on('error', (error) => {
  console.error('启动开发服务器失败:', error);
});