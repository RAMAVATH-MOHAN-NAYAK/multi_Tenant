// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRouter = require('./routes/auth');
const tenantsRouter = require('./routes/tenants');
const notesRouter = require('./routes/notes');
const Tenant = require('./models/Tenant');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/auth', authRouter);
app.use('/tenants', tenantsRouter);
app.use('/notes', notesRouter); 

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/multitenant';
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('MongoDB connected');

    // Seed tenants if none exist
    const count = await Tenant.countDocuments();
    if (count === 0) {
      await Tenant.insertMany([
        { name: 'Acme', slug: 'acme', plan: 'free' },
        { name: 'Globex', slug: 'globex', plan: 'free' },
      ]);
      console.log('Default tenants inserted: Acme, Globex');
    }
  })
  .catch(err => console.error('MongoDB connection error:', err));

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
