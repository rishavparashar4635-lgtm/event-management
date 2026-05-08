const mongoose = require('mongoose');

const ServiceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: Number,
  category: String,
  images: [String],
  availableDates: [String],
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  // Optional fields used by frontend filters
  minCapacity: { type: Number, default: 1 },
  maxCapacity: { type: Number, default: 100000 },
  location: { type: String, default: '' },
  preferredLocations: { type: [String], default: [] },
});

module.exports = mongoose.model('Service', ServiceSchema);
