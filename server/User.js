const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // In production, hash this!
  role: { type: String, enum: ['customer', 'venue_owner', 'service_provider'], required: true },
});

module.exports = mongoose.model('User', UserSchema);
