const jwt = require('jsonwebtoken');

/**
 * JWT认证中间件
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: '缺少访问令牌' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      console.error('Token验证失败:', err);
      return res.status(403).json({ error: '无效的访问令牌' });
    }

    req.userId = decoded.userId;
    req.openId = decoded.openId;
    next();
  });
}

/**
 * 可选认证中间件（token可选）
 */
function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next();
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (!err) {
      req.userId = decoded.userId;
      req.openId = decoded.openId;
    }
    next();
  });
}

module.exports = {
  authenticateToken,
  optionalAuth
};