import { Router } from 'express';
import { prisma } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate); // todas as rotas abaixo exigem JWT

// ADMIN enxerga tudo; CLIENT apenas as próprias tarefas
const scope = (user) => (user.role === 'ADMIN' ? {} : { userId: user.id });

// Busca a tarefa respeitando o escopo de permissão
const findOwned = (req) =>
  prisma.task.findFirst({ where: { id: Number(req.params.id), ...scope(req.user) } });

router.get('/', async (req, res) => {
  const tasks = await prisma.task.findMany({
    where: scope(req.user),
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(tasks);
});

router.post('/', async (req, res) => {
  const { title, description } = req.body || {};
  if (!title?.trim()) return res.status(400).json({ message: 'O título é obrigatório' });
  const task = await prisma.task.create({
    data: { title: title.trim(), description, userId: req.user.id },
  });
  res.status(201).json(task);
});

router.patch('/:id', async (req, res) => {
  if (!(await findOwned(req))) return res.status(404).json({ message: 'Tarefa não encontrada' });
  const { title, description, status } = req.body || {};
  if (status && !['PENDING', 'DONE'].includes(status)) {
    return res.status(400).json({ message: 'Status inválido' });
  }
  const task = await prisma.task.update({
    where: { id: Number(req.params.id) },
    data: { title, description, status },
  });
  res.json(task);
});

router.delete('/:id', async (req, res) => {
  if (!(await findOwned(req))) return res.status(404).json({ message: 'Tarefa não encontrada' });
  await prisma.task.delete({ where: { id: Number(req.params.id) } });
  res.status(204).end();
});

export default router;
