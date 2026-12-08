import { connectDatabase, disconnectDatabase } from '../config/db';
import { ensureSeedData } from './seedData';

async function runSeed() {
  try {
    await connectDatabase();
    const result = await ensureSeedData();
    if (result.seeded) {
      console.log('Database seeded successfully with fictional OCAI Awards 2026 data.');
    } else {
      console.log('Database already contains data; skipping seed.');
    }
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

runSeed();
