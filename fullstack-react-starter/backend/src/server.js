import 'dotenv/config';
import bcrypt from 'bcryptjs';
import app from './app.js';
import { prisma } from './db.js';

const port = process.env.PORT || 3333;

if (!process.env.JWT_SECRET) {
  console.error('❌ Defina JWT_SECRET no arquivo .env');
  process.exit(1);
}

// Cria usuários e tarefas de teste apenas se o banco estiver vazio
async function seedIfEmpty() {
  if ((await prisma.user.count()) > 0) return;

  const admin = await prisma.user.create({
    data: { name: 'Administrador', email: 'admin@teste.com', password: await bcrypt.hash('Admin@123', 10), role: 'ADMIN' },
  });
  const cliente = await prisma.user.create({
    data: { name: 'Cliente Teste', email: 'cliente@teste.com', password: await bcrypt.hash('Cliente@123', 10), role: 'CLIENT' },
  });

  await prisma.task.createMany({
    data: [
      { title: 'Revisar relatório mensal', description: 'Conferir números do último mês', userId: admin.id },
      { title: 'Cadastrar novos clientes', status: 'DONE', userId: admin.id },
      { title: 'Enviar proposta comercial', description: 'Prazo: sexta-feira', userId: cliente.id },
      { title: 'Atualizar dados de contato', status: 'DONE', userId: cliente.id },
      { title: 'Agendar reunião de alinhamento', userId: cliente.id },
    ],
  });
  console.log('✅ Usuários de teste criados');
}

await prisma.$connect();
await seedIfEmpty();
app.listen(port, '0.0.0.0', () => console.log(`🚀 API rodando em http://localhost:${port}/api`));
