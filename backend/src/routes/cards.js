import { Router } from 'express';
import { nanoid } from 'nanoid';
import Card from '../models/Card.js';
import auth from '../middleware/auth.js';
const router = Router();

router.get('/cards', auth, async (req, res, next) => {
  try { res.json(await Card.find({ user: req.user._id }).sort({ updatedAt: -1 })); } catch (e) { next(e); }
});
router.post('/cards', auth, async (req, res, next) => {
  try {
    if (!req.body.fullName?.trim()) return res.status(400).json({ message: 'Full name is required' });
    const card = await Card.create({ ...req.body, user: req.user._id, slug: nanoid(10) });
    res.status(201).json(card);
  } catch (e) { next(e); }
});
router.get('/cards/:id', auth, async (req, res, next) => {
  try {
    const card = await Card.findById(req.params.id);
    if (!card) return res.status(404).json({ message: 'Card not found' });
    if (String(card.user) !== String(req.user._id) && req.user.role !== 'admin') return res.sendStatus(403);
    res.json(card);
  } catch (e) { next(e); }
});
router.put('/cards/:id', auth, async (req, res, next) => {
  try {
    const allowed = ['title','fullName','jobTitle','company','email','phone','website','tagline','template','primaryColor','backgroundColor'];
    const update = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)));
    const card = await Card.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, update, { new: true, runValidators: true });
    if (!card) return res.status(404).json({ message: 'Card not found' });
    res.json(card);
  } catch (e) { next(e); }
});
router.delete('/cards/:id', auth, async (req, res, next) => {
  try {
    const card = await Card.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!card) return res.status(404).json({ message: 'Card not found' });
    res.json({ message: 'Card deleted' });
  } catch (e) { next(e); }
});
router.get('/:slug', async (req, res, next) => {
  try {
    const card = await Card.findOne({ slug: req.params.slug }).select('-user -__v');
    if (!card) return res.status(404).json({ message: 'Public card not found' });
    res.json(card);
  } catch (e) { next(e); }
});
export default router;
