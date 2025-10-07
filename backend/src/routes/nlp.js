// src/routes/nlp.js
const express = require('express');
const router = express.Router();

// simple health check route
router.get('/', (req, res) => {
  res.json({ message: 'NLP route active' });
});

module.exports = router;
