// routes/tenants.js
const express = require('express');
const router = express.Router();
const Tenant = require('../models/Tenant');

// GET /tenants -> return all tenants
router.get('/', async (req, res) => {
  try {
    const tenants = await Tenant.find({}, '_id name');
    res.json(tenants);
  } catch (err) {
    console.error('Fetch tenants error', err);
    res.status(500).json({ error: 'internal server error' });
  }
});

module.exports = router;
