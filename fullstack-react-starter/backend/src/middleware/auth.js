import jwt from 'jsonwebtoken';

// Valida o header "Authorization: Bearer <token>" e popula req.user
export function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Token não informado' });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: Number(payload.sub), role: payload.role };
    next();
  } catch {
    res.status(401).json({ message: 'Token inválido ou expirado' });
  }
}

// Restringe a rota a determinados perfis (ex.: requireRole('ADMIN'))
export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Acesso negado' });
