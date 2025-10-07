const express = require('express');
const router = express.Router();
const { User } = require('../models');

// For MVP we allow creating / fetching a profile
router.get('/:id', async (req, res) => {
  const u = await User.findByPk(req.params.id);
  if (!u) return res.status(404).json({ message: 'User not found' });
  res.json(u);
});

router.post('/', async (req, res) => {
  const body = req.body;
  const user = await User.create(body);
  res.json(user);
});

module.exports = router;
