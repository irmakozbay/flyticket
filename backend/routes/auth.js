const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Sequelize modelimizi çekiyoruz

// --- KAYIT OL (REGISTER) ---
router.post('/register', async (req, res) => {
  const { name, surname, email, password } = req.body;

  try {
    // 1. Bu mail kayıtlı mı?
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Bu e-posta adresi zaten kullanılıyor.' });
    }

    // 2. Şifreyi şifrele
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Kullanıcıyı kaydet
    await User.create({
      name,
      surname,
      email,
      password: hashedPassword
    });

    res.status(201).json({ message: 'Kayıt başarılı! Şimdi giriş yapabilirsiniz.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Kayıt olurken sunucu hatası.' });
  }
});

// --- GİRİŞ YAP (LOGIN) ---
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Kullanıcıyı bul
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: 'Geçersiz e-posta veya şifre.' });
    }

    // 2. Şifre kontrolü
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Geçersiz e-posta veya şifre.' });
    }

    // 3. Token oluştur
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(200).json({
      message: 'Login successful!',
      token: token,
      user: {
        id: user.id,
        name: user.name,
        surname: user.surname,
        email: user.email
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Giriş yaparken sunucu hatası.' });
  }
});

module.exports = router;