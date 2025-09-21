---
inclusion: manual
---

# 部署和运维指南

## 部署环境准备

### 服务器环境要求
- **操作系统**: Ubuntu 20.04 LTS 或 CentOS 8+
- **CPU**: 2核心以上
- **内存**: 4GB以上
- **存储**: 40GB以上 SSD
- **带宽**: 5Mbps以上

### 软件环境安装
```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Node.js 16+
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 MySQL 8.0
sudo apt install mysql-server-8.0
sudo mysql_secure_installation

# 安装 Nginx
sudo apt install nginx

# 安装 PM2
sudo npm install -g pm2

# 安装 Git
sudo apt install git
```

## 后端服务部署

### 1. 代码部署
```bash
# 克隆代码
git clone <repository-url> /var/www/calorie-ai
cd /var/www/calorie-ai/backend

# 安装依赖
npm install --production

# 创建环境变量文件
cp .env.example .env
# 编辑 .env 文件配置生产环境变量
```

### 2. 数据库初始化
```bash
# 创建数据库
mysql -u root -p
CREATE DATABASE cal_ai_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'cal_ai_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON cal_ai_db.* TO 'cal_ai_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# 导入数据库结构
mysql -u cal_ai_user -p cal_ai_db < database/schema.sql

# 导入初始数据
mysql -u cal_ai_user -p cal_ai_db < database/seed.sql
```

### 3. PM2 进程管理
```bash
# 创建 PM2 配置文件
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'cal-ai-backend',
    script: 'server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '1G',
    node_args: '--max_old_space_size=1024'
  }]
};
EOF

# 启动应用
pm2 start ecosystem.config.js --env production

# 保存 PM2 配置
pm2 save

# 设置开机自启
pm2 startup
```

### 4. Nginx 反向代理配置
```bash
# 创建 Nginx 配置文件
sudo cat > /etc/nginx/sites-available/cal-ai << EOF
server {
    listen 80;
    server_name your-domain.com;

    # 重定向到 HTTPS
    return 301 https://\$server_name\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL 证书配置
    ssl_certificate /etc/ssl/certs/your-domain.crt;
    ssl_certificate_key /etc/ssl/private/your-domain.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    # 安全头
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";

    # 日志配置
    access_log /var/log/nginx/cal-ai.access.log;
    error_log /var/log/nginx/cal-ai.error.log;

    # 反向代理到 Node.js 应用
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        
        # 超时设置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # 健康检查
    location /health {
        proxy_pass http://localhost:3000;
        access_log off;
    }

    # 文件上传大小限制
    client_max_body_size 10M;

    # 静态文件缓存
    location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
EOF

# 启用站点
sudo ln -s /etc/nginx/sites-available/cal-ai /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## SSL 证书配置

### 使用 Let's Encrypt 免费证书
```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com

# 设置自动续期
sudo crontab -e
# 添加以下行
0 12 * * * /usr/bin/certbot renew --quiet
```

## 前端小程序部署

### 1. 配置后端 API 地址
```javascript
// frontend/utils/config.js
const config = {
  API_BASE_URL: 'https://your-domain.com/api',
  // 其他配置...
};

module.exports = config;
```

### 2. 微信公众平台配置
1. 登录微信公众平台
2. 进入"开发" -> "开发设置"
3. 配置服务器域名：
   - **request合法域名**: `https://your-domain.com`
   - **uploadFile合法域名**: `https://your-domain.com`
   - **downloadFile合法域名**: `https://your-cos-bucket.cos.region.myqcloud.com`

### 3. 小程序发布流程
```bash
# 在微信开发者工具中
1. 点击"上传"按钮
2. 填写版本号和项目备注
3. 上传代码到微信后台

# 在微信公众平台
1. 进入"版本管理"页面
2. 将开发版本设为体验版
3. 提交审核
4. 审核通过后发布
```

## 监控和日志

### 1. 应用监控
```bash
# PM2 监控
pm2 monit

# 查看应用状态
pm2 status

# 查看日志
pm2 logs cal-ai-backend

# 重启应用
pm2 restart cal-ai-backend
```

### 2. 系统监控
```bash
# 安装系统监控工具
sudo apt install htop iotop nethogs

# 查看系统资源使用
htop

# 查看磁盘使用
df -h

# 查看内存使用
free -h

# 查看网络连接
netstat -tulpn
```

### 3. 日志管理
```bash
# 创建日志轮转配置
sudo cat > /etc/logrotate.d/cal-ai << EOF
/var/www/calorie-ai/backend/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        pm2 reload cal-ai-backend
    endscript
}
EOF

# Nginx 日志轮转
sudo cat > /etc/logrotate.d/cal-ai-nginx << EOF
/var/log/nginx/cal-ai.*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        systemctl reload nginx
    endscript
}
EOF
```

## 数据库备份和恢复

### 1. 自动备份脚本
```bash
# 创建备份脚本
sudo cat > /usr/local/bin/backup-cal-ai.sh << 'EOF'
#!/bin/bash

# 配置
DB_NAME="cal_ai_db"
DB_USER="cal_ai_user"
DB_PASS="your_password"
BACKUP_DIR="/var/backups/cal-ai"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/cal_ai_backup_$DATE.sql"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 数据库备份
mysqldump -u $DB_USER -p$DB_PASS --single-transaction --routines --triggers $DB_NAME > $BACKUP_FILE

# 压缩备份文件
gzip $BACKUP_FILE

# 删除7天前的备份
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

# 上传到云存储（可选）
# aws s3 cp $BACKUP_FILE.gz s3://your-backup-bucket/

echo "备份完成: $BACKUP_FILE.gz"
EOF

# 设置执行权限
sudo chmod +x /usr/local/bin/backup-cal-ai.sh

# 设置定时备份（每天凌晨2点）
sudo crontab -e
# 添加以下行
0 2 * * * /usr/local/bin/backup-cal-ai.sh
```

### 2. 数据恢复
```bash
# 恢复数据库
gunzip -c /var/backups/cal-ai/cal_ai_backup_20240101_020000.sql.gz | mysql -u cal_ai_user -p cal_ai_db
```

## 性能优化

### 1. 数据库优化
```sql
-- 添加必要的索引
CREATE INDEX idx_food_entries_user_date ON food_entries(user_id, consumed_at);
CREATE INDEX idx_exercise_entries_user_date ON exercise_entries(user_id, exercised_at);

-- 优化 MySQL 配置
-- 编辑 /etc/mysql/mysql.conf.d/mysqld.cnf
[mysqld]
innodb_buffer_pool_size = 1G
innodb_log_file_size = 256M
query_cache_size = 128M
max_connections = 200
```

### 2. 应用缓存
```javascript
// 使用 Redis 缓存
const redis = require('redis');
const client = redis.createClient();

// 缓存用户数据
const cacheUserData = async (userId, data) => {
  await client.setex(`user:${userId}`, 3600, JSON.stringify(data));
};

// 获取缓存数据
const getCachedUserData = async (userId) => {
  const cached = await client.get(`user:${userId}`);
  return cached ? JSON.parse(cached) : null;
};
```

### 3. CDN 配置
```bash
# 配置腾讯云 CDN
# 1. 在腾讯云控制台创建 CDN 域名
# 2. 配置源站为你的服务器
# 3. 设置缓存规则
# 4. 更新小程序中的图片 URL
```

## 安全加固

### 1. 服务器安全
```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 配置防火墙
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443

# 禁用 root 登录
sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
sudo systemctl restart ssh

# 安装 fail2ban
sudo apt install fail2ban
sudo systemctl enable fail2ban
```

### 2. 应用安全
```javascript
// 使用 helmet 增强安全性
const helmet = require('helmet');
app.use(helmet());

// 限制请求频率
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100 // 限制每个IP 100次请求
});
app.use('/api/', limiter);

// 输入验证
const Joi = require('joi');
const validateInput = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    next();
  };
};
```

## 故障排除

### 1. 常见问题诊断
```bash
# 检查应用状态
pm2 status

# 查看应用日志
pm2 logs cal-ai-backend --lines 100

# 检查端口占用
netstat -tulpn | grep :3000

# 检查磁盘空间
df -h

# 检查内存使用
free -h

# 检查数据库连接
mysql -u cal_ai_user -p -e "SELECT 1"
```

### 2. 性能问题排查
```bash
# 查看系统负载
uptime

# 查看进程资源使用
top -p $(pgrep -f "cal-ai-backend")

# 查看数据库慢查询
mysql -u root -p -e "SHOW PROCESSLIST;"

# 分析 Nginx 访问日志
tail -f /var/log/nginx/cal-ai.access.log | grep -E "(5[0-9]{2}|4[0-9]{2})"
```

### 3. 应急处理
```bash
# 重启应用
pm2 restart cal-ai-backend

# 重启数据库
sudo systemctl restart mysql

# 重启 Nginx
sudo systemctl restart nginx

# 清理日志文件
sudo find /var/log -name "*.log" -size +100M -delete

# 清理临时文件
sudo find /tmp -type f -atime +7 -delete
```

## 更新部署

### 1. 代码更新流程
```bash
# 创建更新脚本
cat > /var/www/calorie-ai/deploy.sh << 'EOF'
#!/bin/bash

echo "开始部署..."

# 备份当前版本
cp -r /var/www/calorie-ai /var/www/calorie-ai.backup.$(date +%Y%m%d_%H%M%S)

# 拉取最新代码
cd /var/www/calorie-ai
git pull origin main

# 安装依赖
cd backend
npm install --production

# 数据库迁移（如果有）
# mysql -u cal_ai_user -p cal_ai_db < database/migrations/latest.sql

# 重启应用
pm2 restart cal-ai-backend

echo "部署完成"
EOF

chmod +x /var/www/calorie-ai/deploy.sh
```

### 2. 零停机部署
```bash
# 使用 PM2 的 graceful reload
pm2 reload cal-ai-backend

# 或者使用蓝绿部署
# 1. 启动新版本应用在不同端口
# 2. 更新 Nginx 配置指向新端口
# 3. 重载 Nginx 配置
# 4. 停止旧版本应用
```

## 监控告警

### 1. 系统监控
```bash
# 安装监控工具
sudo apt install prometheus node-exporter

# 配置 Prometheus
# 配置 Grafana 仪表板
# 设置告警规则
```

### 2. 应用监控
```javascript
// 健康检查端点
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// 错误监控
process.on('uncaughtException', (error) => {
  console.error('未捕获的异常:', error);
  // 发送告警通知
  process.exit(1);
});
```