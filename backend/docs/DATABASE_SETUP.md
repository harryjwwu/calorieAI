# 数据库设置指南

## 1. 安装 MySQL

### macOS (使用 Homebrew)
```bash
# 安装 MySQL
brew install mysql

# 启动 MySQL 服务
brew services start mysql

# 安全配置
mysql_secure_installation
```

### Ubuntu/Debian
```bash
# 更新包列表
sudo apt update

# 安装 MySQL
sudo apt install mysql-server

# 安全配置
sudo mysql_secure_installation

# 启动服务
sudo systemctl start mysql
sudo systemctl enable mysql
```

### Windows
1. 下载 MySQL Installer from https://dev.mysql.com/downloads/installer/
2. 运行安装程序并选择 "Developer Default"
3. 按照向导完成安装

## 2. 连接到 MySQL

### 使用命令行连接
```bash
# 连接到本地 MySQL（使用 root 用户）
mysql -h localhost -u root -p

# 如果没有设置密码，直接连接
mysql -h localhost -u root
```

### 首次连接可能遇到的问题

#### 问题1: Access denied for user 'root'@'localhost'
```bash
# 解决方案1: 重置 root 密码
sudo mysql
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'your_password';
FLUSH PRIVILEGES;
EXIT;

# 解决方案2: 使用 sudo 连接
sudo mysql -u root
```

#### 问题2: Can't connect to local MySQL server
```bash
# 检查 MySQL 服务状态
# macOS
brew services list | grep mysql

# Ubuntu/Linux
sudo systemctl status mysql

# 启动 MySQL 服务
# macOS
brew services start mysql

# Ubuntu/Linux
sudo systemctl start mysql
```

## 3. 创建数据库用户（推荐）

为了安全起见，建议创建专门的数据库用户：

```sql
-- 连接到 MySQL
mysql -u root -p

-- 创建数据库
CREATE DATABASE cal_ai_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 创建用户
CREATE USER 'cal_ai_user'@'localhost' IDENTIFIED BY 'your_strong_password';

-- 授权
GRANT ALL PRIVILEGES ON cal_ai_db.* TO 'cal_ai_user'@'localhost';

-- 刷新权限
FLUSH PRIVILEGES;

-- 退出
EXIT;
```

## 4. 配置环境变量

复制环境变量模板：
```bash
cd backend
cp .env.example .env
```

编辑 `.env` 文件：
```env
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=cal_ai_user
DB_PASSWORD=your_strong_password
DB_NAME=cal_ai_db

# 或者使用 root 用户（不推荐生产环境）
# DB_USER=root
# DB_PASSWORD=your_root_password
```

## 5. 测试数据库连接

```bash
# 进入后端目录
cd backend

# 安装依赖
npm install

# 测试数据库连接
npm run test-db
```

如果连接成功，你会看到类似输出：
```
🔍 测试数据库连接...
✅ 成功连接到 MySQL 服务器
✅ MySQL 版本: 8.0.35
⚠️  数据库 cal_ai_db 不存在，请运行初始化脚本
🎉 数据库连接测试完成！
```

## 6. 初始化数据库

```bash
# 创建数据库和表结构
npm run init-db
```

成功后你会看到：
```
🚀 开始初始化数据库...
✅ 成功连接到 MySQL 服务器
✅ 数据库 cal_ai_db 创建成功
✅ 执行 SQL 语句成功
...
✅ 数据库表创建完成:
   - users
   - food_database
   - food_entries
   - exercise_types
   - exercise_entries
   - water_entries
   - weight_entries
   - search_history
   - ai_recommendations
   - user_settings
🎉 数据库初始化完成！
```

## 7. 验证数据库设置

再次运行连接测试：
```bash
npm run test-db
```

现在应该显示所有表都已创建：
```
✅ 数据库表:
   - users
   - food_database
   - food_entries
   - exercise_types
   - exercise_entries
   - water_entries
   - weight_entries
   - search_history
   - ai_recommendations
   - user_settings
```

## 8. 手动验证（可选）

你也可以手动连接数据库验证：

```bash
# 连接到数据库
mysql -h localhost -u cal_ai_user -p cal_ai_db

# 查看表结构
SHOW TABLES;

# 查看用户表结构
DESCRIBE users;

# 退出
EXIT;
```

## 常见问题排查

### 1. MySQL 服务未启动
```bash
# macOS
brew services start mysql

# Ubuntu/Linux
sudo systemctl start mysql

# Windows
net start mysql
```

### 2. 端口被占用
```bash
# 检查 3306 端口
netstat -an | grep 3306

# 或者使用其他端口
# 在 .env 文件中设置 DB_PORT=3307
```

### 3. 权限问题
```sql
-- 重新授权
GRANT ALL PRIVILEGES ON cal_ai_db.* TO 'cal_ai_user'@'localhost';
FLUSH PRIVILEGES;
```

### 4. 字符集问题
```sql
-- 检查数据库字符集
SHOW CREATE DATABASE cal_ai_db;

-- 应该显示 utf8mb4
```

### 5. 重置数据库
如果需要重新开始：
```bash
# 删除数据库
mysql -u root -p -e "DROP DATABASE IF EXISTS cal_ai_db;"

# 重新初始化
npm run init-db
```

## 数据库管理工具推荐

### 命令行工具
- **MySQL CLI**: 官方命令行工具
- **mycli**: 增强版命令行工具，支持语法高亮和自动补全

### 图形界面工具
- **MySQL Workbench**: 官方图形界面工具
- **phpMyAdmin**: Web 界面管理工具
- **Sequel Pro** (macOS): 轻量级 MySQL 客户端
- **DBeaver**: 跨平台数据库管理工具

### 安装 MySQL Workbench
```bash
# macOS
brew install --cask mysql-workbench

# Ubuntu
sudo apt install mysql-workbench

# Windows: 从官网下载安装
```

连接信息：
- **Hostname**: localhost
- **Port**: 3306
- **Username**: cal_ai_user
- **Password**: your_password
- **Schema**: cal_ai_db

## 下一步

数据库设置完成后，你可以：

1. 启动后端服务：`npm run dev`
2. 测试 API 接口
3. 开始前端开发
4. 添加种子数据（可选）

如果遇到任何问题，请检查：
1. MySQL 服务是否运行
2. 环境变量配置是否正确
3. 用户权限是否足够
4. 网络连接是否正常