const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Ticket = require('../models/Ticket');
const Flight = require('../models/Flight');
const City = require('../models/City');
const { verifyToken } = require('../middleware/auth');
require('dotenv').config();

// POST /admin/login - Admin login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const admin = await Admin.findOne({ where: { username } });
    if (!admin) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({ message: 'Login successful', token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /admin/tickets - Get all ticket bookings (Admin only)
router.get('/tickets', verifyToken, async (req, res) => {
  try {
    const tickets = await Ticket.findAll({
      include: [{
        model: Flight,
        as: 'flight',
        include: [
          { model: City, as: 'fromCity', attributes: ['city_name'] },
          { model: City, as: 'toCity', attributes: ['city_name'] }
        ]
      }],
      order: [['ticket_id', 'DESC']]
    });

    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;