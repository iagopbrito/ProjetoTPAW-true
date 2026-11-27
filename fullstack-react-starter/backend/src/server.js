import 'dotenv/config';
import app from './app.js';
import { prisma } from './db.js';

const port = process.env.PORT || 3333;

if (!process.env.JWT_SECRET) {
  console.error('❌ Defina JWT_SECRET no arquivo .env');
  process.exit(1);
}

await prisma.$connect(); // falha cedo se o banco estiver indisponível
// 0.0.0.0 permite acesso pelo celular na mesma rede Wi-Fi
app.listen(port, '0.0.0.0', () => console.log(`🚀 API rodando em http://localhost:${port}/api`));
