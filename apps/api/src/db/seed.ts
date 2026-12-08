import { env } from '../config/env';
import { db, pool } from './client';
import { seedDatabase } from './seed-core';

const result = await seedDatabase(db, {
  adminEmail: env.SEED_ADMIN_EMAIL,
  adminPassword: env.SEED_ADMIN_PASSWORD,
});
if (result.created) {
  console.log(
    `Created Super Admin ${env.SEED_ADMIN_EMAIL} (password from SEED_ADMIN_PASSWORD; must be changed at first login)`,
  );
}
console.log(`Seed complete: ${result.permissions} permissions, ${result.roles} roles`);
// TODO: seed default rating scale, competencies and values once the CBC tables exist
// (DEFAULT_RATING_LEVELS / CORE_COMPETENCIES / VALUES from @hsms/shared).
await pool.end();
