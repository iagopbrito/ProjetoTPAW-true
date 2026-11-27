// Dados iniciais para testes: npm run seed
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.task.deleteMany();
  await prisma.user.deleteMany();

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
  console.log('✅ Seed concluído: admin@teste.com / cliente@teste.com');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
