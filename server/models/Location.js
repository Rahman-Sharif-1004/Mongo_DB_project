const mongoose = require('mongoose');

const LocationSchema = new mongoose.Schema({
  place: { type: String, required: true },
  block: { type: String, required: true },
  floor: { type: Number, required: true }
});

module.exports = mongoose.model('Location', LocationSchema);