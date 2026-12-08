import { Router } from 'express';
const router = Router();
const templates = [
  { id: 'modern', name: 'Modern Minimal', description: 'Clean layout with a bold accent', primaryColor: '#6d5dfc', backgroundColor: '#ffffff' },
  { id: 'midnight', name: 'Midnight', description: 'Dark professional style', primaryColor: '#f6c85f', backgroundColor: '#172033' },
  { id: 'nature', name: 'Fresh & Natural', description: 'Soft green business look', primaryColor: '#16856b', backgroundColor: '#f3fbf7' },
  { id: 'coral', name: 'Creative Coral', description: 'Warm creative portfolio style', primaryColor: '#f06464', backgroundColor: '#fff8f4' }
];
router.get('/', (_req, res) => res.json(templates));
export default router;
