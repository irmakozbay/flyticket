const jwt = require('jsonwebtoken');
require('dotenv').config();

// 1. MEVCUT OLAN: Sadece Adminler için (Buna hiç dokunmadık, admin panelin bozulmaz)
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded; 
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid admin token.' });
  }
};

// 2. YENİ EKLENEN: Sadece normal kullanıcılar (Yolcular) için
const verifyUserToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Erişim reddedildi. Token bulunamadı.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Burada req.user yapıyoruz!
    next();
  } catch (err) {
    res.status(401).json({ error: 'Geçersiz veya süresi dolmuş token.' });
  }
};

// İkisini de dışa aktarıyoruz
module.exports = { verifyToken, verifyUserToken };