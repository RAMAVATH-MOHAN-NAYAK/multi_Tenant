const express = require('express');
const router = express.Router();
const Note = require('../models/Note');
const Tenant = require('../models/Tenant');
const auth = require('../middleware/auth');

const FREE_LIMIT = 3;

router.use(auth);

// list notes for tenant
router.get('/', async (req, res) => {
  const tenantId = req.user.tenantId;
  const notes = await Note.find({ tenantId }).sort({ createdAt: -1 });
  res.json(notes);
});

// create note (respect plan)
router.post('/', async (req, res) => {
  const tenantId = req.user.tenantId;
  const { title, content } = req.body || {};
  if (!title) return res.status(400).json({ error: 'title required' });
  const tenant = await Tenant.findById(tenantId);
  if (!tenant) return res.status(400).json({ error: 'tenant not found' });
  if (tenant.plan === 'free') {
    const count = await Note.countDocuments({ tenantId });
    if (count >= FREE_LIMIT) return res.status(403).json({ error: 'note limit reached', limit: FREE_LIMIT });
  }
  const note = await Note.create({ title, content: content || '', tenantId });
  res.status(201).json(note);
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const tenantId = req.user.tenantId;
  const note = await Note.findById(id);
  if (!note || String(note.tenantId) !== String(tenantId)) return res.status(404).json({ error: 'not found' });
  res.json(note);
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const tenantId = req.user.tenantId;
  const note = await Note.findById(id);
  if (!note || String(note.tenantId) !== String(tenantId)) return res.status(404).json({ error: 'not found' });
  const { title, content } = req.body || {};
  note.title = title ?? note.title;
  note.content = content ?? note.content;
  await note.save();
  res.json(note);
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const tenantId = req.user.tenantId;
  const note = await Note.findById(id);
  if (!note || String(note.tenantId) !== String(tenantId)) return res.status(404).json({ error: 'not found' });
  await note.deleteOne();
  res.json({ ok: true });
});

module.exports = router;
