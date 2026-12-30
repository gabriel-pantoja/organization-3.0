import type { DataSource } from 'typeorm';
import { Bill } from '../../modules/bills/entities/bill.entity.js';
import { Category } from '../../modules/categories/entities/category.entity.js';
import { today } from '../../core/dates/today.js';
import { User } from '../../modules/users/entities/user.entity.js';

export const SEED_BILL_OWNERS = [
  'ana.souza@example.com',
  'bruno.lima@example.com',
];

/** Dia de um mês contado a partir do atual (-1 é o anterior). */
const dayIn = (offset: number, day: number): string => {
  const [year, month] = today().split('-').map(Number);
  return new Date(Date.UTC(year, month - 1 + offset, day))
    .toISOString()
    .slice(0, 10);
};

/** Os mesmos exemplos dos dados simulados do front. */
const examples = () => [
  // Atrasada a partir do dia 6.
  {
    description: 'Aluguel',
    category: 'Moradia',
    amountCents: 150000,
    dueDate: dayIn(0, 5),
  },
  {
    description: 'Internet',
    category: 'Moradia',
    amountCents: 9990,
    dueDate: dayIn(0, 28),
  },
  {
    description: 'Mercado',
    category: 'Alimentação',
    amountCents: 65000,
    dueDate: dayIn(0, 10),
    paidAt: today(),
    paidTime: '09:15',
    paymentMethod: 'pix' as const,
    bank: 'nubank' as const,
  },
  ...[198000, 231500, 187300, 254900, 219990].map((amountCents, index) => ({
    description: 'Despesas da casa',
    category: 'Moradia',
    amountCents,
    dueDate: dayIn(index - 5, 10),
    paidAt: dayIn(index - 5, 10),
    paidTime: '14:30',
    paymentMethod: 'boleto' as const,
    bank: 'itau' as const,
  })),
  {
    description: 'Seguro do carro',
    category: 'Transporte',
    amountCents: 32000,
    dueDate: dayIn(1, 8),
  },
];

export const SEED_BILLS_PER_USER = examples().length;

/**
 * Cria as contas de exemplo de quem ainda não tem nenhuma. Devolve quantas
 * foram criadas.
 */
export async function seedBills(dataSource: DataSource): Promise<number> {
  const users = dataSource.getRepository(User);
  const bills = dataSource.getRepository(Bill);
  let created = 0;

  for (const email of SEED_BILL_OWNERS) {
    const user = await users.findOneBy({ email });
    if (!user || (await bills.existsBy({ userId: user.id }))) continue;

    const categories = await dataSource
      .getRepository(Category)
      .findBy({ userId: user.id });
    const idOf = new Map(categories.map(({ name, id }) => [name, id]));
    const rows = examples().map(({ category, ...bill }) => ({
      ...bill,
      userId: user.id,
      // Quem renomeou ou excluiu a categoria fica com a conta sem ela.
      categoryId: idOf.get(category) ?? null,
    }));
    await bills.insert(rows);
    created += rows.length;
  }

  return created;
}
