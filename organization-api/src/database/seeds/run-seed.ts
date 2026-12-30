// Comando `npm run seed`, sobre o código compilado.
import dataSource from '../data-source.js';
import { seedBills } from './bills.seed.js';
import { seedUsers } from './users.seed.js';

// Contas com senha conhecida nunca podem existir fora do desenvolvimento.
// O `data-source.js` já carregou o `.env`; sem NODE_ENV, vale `development`.
const nodeEnv = process.env.NODE_ENV ?? 'development';

if (nodeEnv === 'development') {
  await dataSource.initialize();
  try {
    console.log(`Seed: ${await seedUsers(dataSource)} usuário(s) criado(s)`);
    console.log(`Seed: ${await seedBills(dataSource)} conta(s) criada(s)`);
  } finally {
    await dataSource.destroy();
  }
} else {
  console.log(`Seed ignorado: NODE_ENV=${nodeEnv}`);
}
