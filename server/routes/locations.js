const express  = require('express');
const router   = express.Router();
const Location = require('../models/Location');

router.get('/search', async (req, res) => {
  const { q } = req.query;
  const loc = await Location.findOne({ place: new RegExp(q, 'i') });
  if (!loc) return res.status(404).json({ message: 'Location not found' });
  res.json(loc);
});

module.exports = router;