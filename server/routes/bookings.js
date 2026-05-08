const express = require('express');
const router = express.Router();
const Booking = require('../Booking');

// Create a new booking
router.post('/', async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.save();
    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all bookings (optionally filter by customerId, venueId, or serviceId)
router.get('/', async (req, res) => {
  try {
    const { customerId, venueId, serviceId } = req.query;
    let filter = {};
    if (customerId) filter.customerId = customerId;
    if (venueId) filter.venueId = venueId;
    if (serviceId) filter.serviceIds = serviceId;
    const bookings = await Booking.find(filter).populate('customerId venueId serviceIds');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a single booking by ID
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('customerId venueId serviceIds');
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update booking status
router.patch('/:id', async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
