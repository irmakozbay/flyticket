const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const Flight = require('../models/Flight');
const City = require('../models/City');
const { verifyToken } = require('../middleware/auth');

// 1. GET /flights - ARAMA VE LİSTELEME (Kusursuz Filtreleme)
router.get('/', async (req, res) => {
  try {
    const { from_city, to_city, date } = req.query;
    const where = {};

    if (from_city) where.from_city = from_city;
    if (to_city) where.to_city = to_city;

    let flights = await Flight.findAll({
      where,
      include: [
        { model: City, as: 'fromCity', attributes: ['city_id', 'city_name'] },
        { model: City, as: 'toCity', attributes: ['city_id', 'city_name'] }
      ],
      order: [['departure_time', 'ASC']]
    });

    if (date) {
      flights = flights.filter(flight => {
        if (!flight.departure_time) return false;
        const flightDate = new Date(flight.departure_time);
        const year = flightDate.getFullYear();
        const month = String(flightDate.getMonth() + 1).padStart(2, '0');
        const day = String(flightDate.getDate()).padStart(2, '0');
        const formattedFlightDate = `${year}-${month}-${day}`;
        return formattedFlightDate === date;
      });
    }

    res.json(flights);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. GET /flights/:id - TEK BİR UÇUŞ DETAYINI GETİR (Hata aldığın yer burasıydı, geri eklendi!)
router.get('/:id', async (req, res) => {
  try {
    const flight = await Flight.findByPk(req.params.id, {
      include: [
        { model: City, as: 'fromCity', attributes: ['city_id', 'city_name'] },
        { model: City, as: 'toCity', attributes: ['city_id', 'city_name'] }
      ]
    });

    if (!flight) return res.status(404).json({ error: 'Flight not found' });
    res.json(flight);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. POST /flights - YENİ UÇUŞ EKLE (Saat çakışma kontrollü)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { from_city, to_city, departure_time, arrival_time, price, seats_total } = req.body;

    if (from_city === to_city) {
      return res.status(400).json({ error: 'Departure and arrival cities cannot be the same' });
    }

    const departureHour = new Date(departure_time);
    departureHour.setMinutes(0, 0, 0, 0);
    const nextHour = new Date(departureHour);
    nextHour.setHours(nextHour.getHours() + 1);

    const duplicateDeparture = await Flight.findOne({
      where: {
        from_city,
        departure_time: { [Op.between]: [departureHour, nextHour] }
      }
    });
    if (duplicateDeparture) {
      return res.status(400).json({ error: 'A flight already departs from this city at the same hour' });
    }

    const arrivalHour = new Date(arrival_time);
    arrivalHour.setMinutes(0, 0, 0, 0);
    const nextArrivalHour = new Date(arrivalHour);
    nextArrivalHour.setHours(nextArrivalHour.getHours() + 1);

    const duplicateArrival = await Flight.findOne({
      where: {
        to_city,
        arrival_time: { [Op.between]: [arrivalHour, nextArrivalHour] }
      }
    });
    if (duplicateArrival) {
      return res.status(400).json({ error: 'A flight already arrives at this city at the same hour' });
    }

    const flight = await Flight.create({
      from_city,
      to_city,
      departure_time,
      arrival_time,
      price,
      seats_total,
      seats_available: seats_total
    });

    res.status(201).json({ message: 'Flight created successfully', flight });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. PUT /flights/:id - UÇUŞ GÜNCELLE
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const flight = await Flight.findByPk(req.params.id);
    if (!flight) return res.status(404).json({ error: 'Flight not found' });

    await flight.update(req.body);
    res.json({ message: 'Flight updated successfully', flight });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. DELETE /flights/:id - UÇUŞ SİL
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const flight = await Flight.findByPk(req.params.id);
    if (!flight) return res.status(404).json({ error: 'Flight not found' });

    await flight.destroy();
    res.json({ message: 'Flight deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;