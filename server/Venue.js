const mongoose = require('mongoose');

const VenueSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  location: String,
  capacity: Number,
  price: Number,
  images: [String],
  amenities: [String],
  availableDates: [String],
  owner: { type: String },
});

module.exports = mongoose.model('Venue', VenueSchema);
