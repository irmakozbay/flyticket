const express = require('express');
const router = express.Router();
const City = require('../models/City');

router.get('/', async (req, res) => {
  try {
    const cities = await City.findAll({ order: [['city_name', 'ASC']] });
    res.json(cities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;