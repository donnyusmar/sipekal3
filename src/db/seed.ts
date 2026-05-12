import { db } from './index';
import { users, tickets } from './schema';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
dotenv.config();

async function seed() {
  console.log('Seeding...');
  const passwordHash = await bcrypt.hash('password123', 10);

  const [admin] = await db.insert(users).values({
    name: 'Admin Sarpras',
    email: 'admin@test.com',
    password: passwordHash,
    role: 'admin',
  }).returning();

  const [user] = await db.insert(users).values({
    name: 'Staf Unit',
    email: 'user@test.com',
    password: passwordHash,
    role: 'user',
  }).returning();

  const [teknisi] = await db.insert(users).values({
    name: 'Budi Santoso',
    email: 'teknisi@test.com',
    password: passwordHash,
    role: 'teknisi',
  }).returning();

  console.log('Users created.');

  const priorities = ['low', 'normal', 'high', 'urgent'];
  const statuses = ['menunggu', 'menunggu_verifikasi', 'sedang_diproses', 'selesai', 'ditolak'];
  const locations = ['Ruang UGD', 'Klinik Gigi', 'Laboratorium', 'Ruang Rawat Inap', 'Farmasi'];

  for (let i = 0; i < 20; i++) {
    const status = statuses[i % statuses.length];
    const assigneeId = (status === 'sedang_diproses' || status === 'selesai') ? teknisi.id : null;

    await db.insert(tickets).values({
      title: `Kerusakan ${i + 1}`,
      description: `Deskripsi kerusakan ${i + 1}`,
      location: locations[i % locations.length],
      priority: priorities[i % priorities.length],
      status: status,
      reporterId: user.id,
      assigneeId: assigneeId,
    });
  }

  console.log('Tickets created.');
  process.exit(0);
}

seed().catch(console.error);
