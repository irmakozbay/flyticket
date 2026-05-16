const express = require('express');
const router = express.Router();
const Ticket = require('../models/Ticket');
const Flight = require('../models/Flight');
const City = require('../models/City');
// 1. POST /tickets - Book a ticket
router.post('/', async (req, res) => {
  try {
    const { passenger_name, passenger_surname, passenger_email, flight_id, seat_number } = req.body;

    // Check if flight exists
    const flight = await Flight.findByPk(flight_id);
    if (!flight) {
      return res.status(404).json({ error: 'Flight not found' });
    }

    // Check if seats are available
    if (seat_number) {
      const seatTaken = await Ticket.findOne({
        where: { flight_id, seat_number }
      });
      if (seatTaken) {
        return res.status(400).json({ error: 'This seat is already taken. Please choose a different seat.' });
      }
    }

    // Create ticket
    const ticket = await Ticket.create({
      passenger_name,
      passenger_surname,
      passenger_email,
      flight_id,
      seat_number: seat_number || null
    });

    // Decrease available seats
    await flight.update({ seats_available: flight.seats_available - 1 });

    // Return ticket with flight details
    const ticketWithFlight = await Ticket.findByPk(ticket.ticket_id, {
      include: [{
        model: Flight,
        as: 'flight',
        include: [
          { model: City, as: 'fromCity', attributes: ['city_name'] },
          { model: City, as: 'toCity', attributes: ['city_name'] }
        ]
      }]
    });

    res.status(201).json({ message: 'Ticket booked successfully', ticket: ticketWithFlight });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. ÖZEL ROTA (ÜSTTE OLMALI): GET /tickets/seats/:flight_id - Get taken seats for a flight
router.get('/seats/:flight_id', async (req, res) => {
  try {
    const tickets = await Ticket.findAll({
      where: { flight_id: req.params.flight_id },
      attributes: ['seat_number']
    });
    const takenSeats = tickets
      .map(t => t.seat_number)
      .filter(s => s !== null);
    res.json(takenSeats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. DİNAMİK ROTA (ALTTA OLMALI): GET /tickets/:email - Get tickets by passenger email
router.get('/:email', async (req, res) => {
  try {
    const tickets = await Ticket.findAll({
      where: { passenger_email: req.params.email },
      include: [{
        model: Flight,
        as: 'flight',
        include: [
          { model: City, as: 'fromCity', attributes: ['city_name'] },
          { model: City, as: 'toCity', attributes: ['city_name'] }
        ]
      }]
    });

    if (tickets.length === 0) {
      return res.status(404).json({ error: 'No tickets found for this email' });
    }

    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /tickets/:id - Bilet iptal etme
router.delete('/:id', async (req, res) => {
  try {
    // 1. Silinecek bileti bul
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    // 2. Biletin ait olduğu uçuşu bul
    const flight = await Flight.findByPk(ticket.flight_id);

    // 3. Koltuk boşaldığı için, uçuşun boş koltuk sayısını 1 ARTIR
    if (flight) {
      await flight.update({ seats_available: flight.seats_available + 1 });
    }

    // 4. Son olarak bileti veritabanından sil
    await ticket.destroy();

    res.json({ message: 'Ticket deleted and seat restored successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;