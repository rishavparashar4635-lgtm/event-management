const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  location: { type: String, required: true },
  guestCount: { type: Number, required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue', required: true },
  venueName: { type: String },
  serviceIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
  services: [{ type: String }],
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  totalPrice: { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('Booking', BookingSchema);