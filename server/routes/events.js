const express = require('express');
const router  = express.Router();
const Event   = require('../models/Event');

router.get('/', async (req, res) => {
  const events = await Event.find();
  res.json(events);
});

router.get('/today', async (req, res) => {
  const events = await Event.find({ status: 'today' });
  res.json(events);
});

router.get('/search', async (req, res) => {
  const { q } = req.query;
  const events = await Event.find({ eventName: new RegExp(q, 'i') });
  res.json(events);
});

module.exports = router;
