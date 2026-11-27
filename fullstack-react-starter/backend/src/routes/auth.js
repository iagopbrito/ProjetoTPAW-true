import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

const signToken = (user) =>
  jwt.sign({ role: user.role }, process.env.JWT_SECRET, {
    subject: String(user.id),
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// Remove o hash da senha antes de responder
const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'Informe e-mail e senha' });

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Credenciais inválidas' });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

// POST /api/auth/register (cria sempre um usuário CLIENT)
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ message: 'Nome, e-mail e senha (mín. 6 caracteres) são obrigatórios' });
  }
  const exists = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (exists) return res.status(409).json({ message: 'E-mail já cadastrado' });

  const user = await prisma.user.create({
    data: { name, email: email.toLowerCase().trim(), password: await bcrypt.hash(password, 10) },
  });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) return res.status(401).json({ message: 'Usuário não encontrado' });
  res.json({ user: publicUser(user) });
});

export default router;
