const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  eventName:   { type: String, required: true },
  coordinator: { type: String, required: true },
  date:        { type: String, required: true },
  venue:       { type: String, required: true },
  status:      { type: String, enum: ['open', 'full', 'today'], default: 'open' }
});

module.exports = mongoose.model('Event', EventSchema);