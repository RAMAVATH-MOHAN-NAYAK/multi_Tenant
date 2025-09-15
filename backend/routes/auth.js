// routes/auth.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Tenant = require('../models/Tenant');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const SECRET = process.env.JWT_SECRET || 'dev-secret-please-change';

// Register
// router.post('/register', async (req, res) => {
//   try {
//     const { email, password, tenant } = req.body || {};

//     if (!email || !password || !tenant) {
//       return res.status(400).json({ error: 'email, password and tenant required' });
//     }

//     const existing = await User.findOne({ email });
//     if (existing) return res.status(409).json({ error: 'email already in use' });

//     // Tenant lookup by ID or name
//     let tenantDoc = null;
//     if (/^[0-9a-fA-F]{24}$/.test(tenant)) {
//       tenantDoc = await Tenant.findById(tenant);
//     }
//     if (!tenantDoc) {
//       tenantDoc = await Tenant.findOne({ name: tenant });
//     }
//     if (!tenantDoc) return res.status(400).json({ error: 'invalid tenant' });

//     const hashed = await bcrypt.hash(password, 10);

//     const user = new User({
//       email,
//       password: hashed,
//       role: 'member',
//       tenantId: tenantDoc._id
//     });
//     await user.save();

//     const token = jwt.sign(
//       { sub: user._id, email: user.email, role: user.role, tenantId: user.tenantId },
//       SECRET,
//       { expiresIn: '7d' }
//     );

//     res.status(201).json({
//       token,
//       user: {
//         id: user._id,
//         email: user.email,
//         role: user.role,
//         tenantId: user.tenantId
//       }
//     });

//   } catch (err) {
//     console.error('Register error', err);
//     res.status(500).json({ error: 'internal server error' });
//   }
// });

router.post('/register', async (req, res) => {
  const { email, password, tenant } = req.body; // tenant = tenantId from frontend

  if (!tenant) return res.status(400).json({ error: 'tenant required' });

  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ error: 'email already in use' });

  const user = new User({ email, password, tenantId: tenant, role: 'user' });
  await user.save();

  const token = jwt.sign({ userId: user._id, tenantId: tenant }, process.env.JWT_SECRET, { expiresIn: '1d' });

  res.json({ token, user });
});


// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'invalid credentials' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'invalid credentials' });

    const token = jwt.sign(
      { sub: user._id, email: user.email, role: user.role, tenantId: user.tenantId },
      SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId
      }
    });

  } catch (err) {
    console.error('Login error', err);
    res.status(500).json({ error: 'internal server error' });
  }
});

module.exports = router;
