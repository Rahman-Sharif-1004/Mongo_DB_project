const express      = require('express');
const router       = express.Router();
const Announcement = require('../models/Announcement');

router.get('/', async (req, res) => {
  const list = await Announcement.find().sort({ date: -1 });
  res.json(list);
});

module.exports = router;