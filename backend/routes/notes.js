const express = require('express');
const router = express.Router();
const Note = require('../models/Note');
const auth = require('../middleware/auth');

// Helper: check tenant id
function ensureTenantMatches(req, res) {
  // We assume tenant attached by auth; nothing extra needed for list endpoints
  if(!req.tenant) return res.status(403).json({ error: 'No tenant' });
  return null;
}

// POST /notes
router.post('/', auth, async (req, res) => {
  const err = ensureTenantMatches(req, res);
  if(err) return; // handled

  // Enforce free plan limit
  if(req.tenant.plan === 'free') {
    const count = await Note.countDocuments({ tenantId: req.tenant._id });
    if(count >= 3) return res.status(403).json({ error: 'Note limit reached for Free plan' });
  }

  const { title, body } = req.body;
  const note = new Note({
    title,
    body,
    tenantId: req.tenant._id,
    createdBy: req.user._id
  });
  await note.save();
  res.status(201).json(note);
});

// GET /notes
router.get('/', auth, async (req, res) => {
  if(!req.tenant) return res.status(403).json({ error: 'No tenant' });
  const notes = await Note.find({ tenantId: req.tenant._id }).sort({ createdAt: -1 });
  res.json(notes);
});

// GET /notes/:id
router.get('/:id', auth, async (req, res) => {
  const note = await Note.findById(req.params.id);
  if(!note) return res.status(404).json({ error: 'Not found' });
  if(note.tenantId.toString() !== req.tenant._id.toString()) return res.status(403).json({ error: 'Forbidden' });
  res.json(note);
});

// PUT /notes/:id
router.put('/:id', auth, async (req, res) => {
  const note = await Note.findById(req.params.id);
  if(!note) return res.status(404).json({ error: 'Not found' });
  if(note.tenantId.toString() !== req.tenant._id.toString()) return res.status(403).json({ error: 'Forbidden' });

  const { title, body } = req.body;
  note.title = title ?? note.title;
  note.body = body ?? note.body;
  await note.save();
  res.json(note);
});

// DELETE /notes/:id
router.delete('/:id', auth, async (req, res) => {
  const note = await Note.findById(req.params.id);
  if(!note) return res.status(404).json({ error: 'Not found' });
  if(note.tenantId.toString() !== req.tenant._id.toString()) return res.status(403).json({ error: 'Forbidden' });
  await note.deleteOne();
  res.json({ message: 'Deleted' });
});

module.exports = router;
