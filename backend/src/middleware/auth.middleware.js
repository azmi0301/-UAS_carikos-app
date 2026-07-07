const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token tidak ditemukan' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: 'Token tidak valid' });
  }
};

const ownerOnly = (req, res, next) => {
  if (req.user.role !== 'OWNER') {
    return res.status(403).json({ message: 'Hanya pemilik kos yang bisa melakukan ini' });
  }
  next();
};

module.exports = { authenticate, ownerOnly };
