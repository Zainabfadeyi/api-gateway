#!/usr/bin/env node
// seed-tables.mjs
// Creates 10 tables per branch for every branch in the system.
// Usage: node seed-tables.mjs

const BASE_URL = 'http://54.235.78.18:8080/api';
const EMAIL    = 'admin@demo.com';
const PASSWORD = 'Demo@1234';

// Table layout per branch — 10 tables with realistic capacity mix
const TABLE_LAYOUT = [
  { tableNumber: 1,  capacity: 2 },  // intimate
  { tableNumber: 2,  capacity: 2 },  // intimate
  { tableNumber: 3,  capacity: 4 },  // standard
  { tableNumber: 4,  capacity: 4 },  // standard
  { tableNumber: 5,  capacity: 4 },  // standard
  { tableNumber: 6,  capacity: 4 },  // standard
  { tableNumber: 7,  capacity: 6 },  // group
  { tableNumber: 8,  capacity: 6 },  // group
  { tableNumber: 9,  capacity: 8 },  // large group
  { tableNumber: 10, capacity: 8 },  // large group
];

// ── Helpers ───────────────────────────────────────────────────────────────────

async function api(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers ?? {}) },
  });
  if (!res.ok && res.status !== 204) {
    const body = await res.text().catch(() => '');
    throw new Error(`${options.method ?? 'GET'} ${path} → ${res.status}: ${body}`);
  }
  if (res.status === 204) return null;
  return res.json().catch(() => null);
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  // 1. Login
  console.log('→ Logging in…');
  const loginRes = await api('/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  const token = loginRes?.token ?? loginRes?.accessToken ?? loginRes?.data?.token;
  if (!token) throw new Error('Login failed — no token: ' + JSON.stringify(loginRes));
  console.log('✓ Logged in');

  const auth = {
    Authorization: `Bearer ${token}`,
    'X-User-Id':   'seed-script',
    'X-User-Role': 'HEAD_OFFICE_ADMIN',
  };

  // 2. Fetch all branches
  console.log('\n→ Fetching branches…');
  const branches = await api('/v1/branches', { headers: auth });
  const branchList = Array.isArray(branches)
    ? branches
    : branches?.content ?? branches?.data ?? [];

  if (branchList.length === 0) throw new Error('No branches found. Seed branches first.');
  console.log(`✓ Found ${branchList.length} branches`);

  // 3. Seed tables for each branch
  let totalCreated = 0;
  let totalSkipped = 0;

  for (const branch of branchList) {
    console.log(`\n→ Seeding tables for: ${branch.name} (${branch.id})`);

    for (const table of TABLE_LAYOUT) {
      try {
        await api(`/v1/branches/${branch.id}/tables`, {
          method: 'POST',
          headers: auth,
          body: JSON.stringify({
            tableNumber: table.tableNumber,
            capacity:    table.capacity,
          }),
        });
        console.log(`    ✓ Table ${table.tableNumber} (${table.capacity}-seater)`);
        totalCreated++;
      } catch (e) {
        // 409 = table number already exists for this branch — skip silently
        if (e.message.includes('409')) {
          console.log(`    ⚠ Table ${table.tableNumber} already exists — skipped`);
          totalSkipped++;
        } else {
          console.warn(`    ✗ Table ${table.tableNumber} failed: ${e.message}`);
        }
      }
    }
  }

  console.log(`\n✅ Done!`);
  console.log(`   Created : ${totalCreated} tables`);
  console.log(`   Skipped : ${totalSkipped} (already existed)`);
  console.log(`   Branches: ${branchList.length}`);
}

main().catch(err => {
  console.error('\n❌ Error:', err.message);
  process.exit(1);
});
