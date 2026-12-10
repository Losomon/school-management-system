import { Client } from 'pg';

import { Client } from 'pg';

export default async function globalSetup() {
  const admin = new Client({ connectionString: 'postgres://hsms:hsms@localhost:5432/postgres' });
  await admin.connect();
  await admin.query("SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='hsms_test' AND pid <> pg_backend_pid()");
  await admin.query('DROP DATABASE IF EXISTS hsms_test');
  await admin.query('CREATE DATABASE hsms_test');
  await admin.end();
}
