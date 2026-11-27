import { Router } from 'express';
import { prisma } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// GET /api/dashboard/stats — indicadores para web e mobile
router.get('/stats', authenticate, async (req, res) => {
  const where = req.user.role === 'ADMIN' ? {} : { userId: req.user.id };
  const [pending, done, users] = await Promise.all([
    prisma.task.count({ where: { ...where, status: 'PENDING' } }),
    prisma.task.count({ where: { ...where, status: 'DONE' } }),
    req.user.role === 'ADMIN' ? prisma.user.count() : Promise.resolve(null),
  ]);
  res.json({ total: pending + done, pending, done, users });
});

export default router;
