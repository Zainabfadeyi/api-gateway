#!/usr/bin/env node
// fix-menu.mjs
// 1. Shows all categories + their items (diagnostic)
// 2. Merges duplicate categories
// 3. Fixes the Salad category with actual salad items
// Usage: node fix-menu.mjs

const BASE_URL = 'https://api.foodchain.live';
const EMAIL    = 'admin@demo.com';
const PASSWORD = 'Demo@1234';

const img = (id) =>
  `https://images.unsplash.com/photo-${id}?w=600&auto=format&fit=crop&q=80`;

const SALAD_ITEMS = [
  { name: 'Garden Salad',        description: 'Fresh lettuce, tomatoes, cucumber, carrots and bell peppers with house vinaigrette',  price: 2500, image: img('1512621776951-a57141f2eefd') },
  { name: 'Caesar Salad',        description: 'Crisp romaine lettuce, parmesan shavings, croutons and creamy caesar dressing',       price: 3000, image: img('1550304943-4f24f54ddde9') },
  { name: 'Greek Salad',         description: 'Tomatoes, cucumber, olives, red onion and feta cheese with oregano dressing',         price: 3200, image: img('1540189549336-e6e99c3679fe') },
  { name: 'Grilled Chicken Salad', description: 'Mixed greens topped with grilled chicken strips, avocado and honey-mustard dressing', price: 4000, image: img('1467003909585-2f8a72700288') },
  { name: 'Coleslaw',            description: 'Shredded cabbage and carrots in a light creamy dressing',                             price: 1500, image: img('1538334421852-687c5e83f8f5') },
  { name: 'Fruit Salad',         description: 'Seasonal fresh fruits — watermelon, pineapple, mango and grapes in light syrup',     price: 2000, image: img('1488477181946-6428a0291777') },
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

async function getAllItems(auth) {
  let all = [], page = 0;
  while (true) {
    const res = await api(`/v1/menu/items?page=${page}&size=100`, { headers: auth });
    const content = res?.content ?? res;
    if (!Array.isArray(content) || content.length === 0) break;
    all = all.concat(content);
    if (res?.last ?? content.length < 100) break;
    page++;
  }
  return all;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  // Login
  console.log('→ Logging in…');
  const loginRes = await api('/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  const token = loginRes?.token ?? loginRes?.accessToken ?? loginRes?.data?.token;
  if (!token) throw new Error('Login failed: ' + JSON.stringify(loginRes));
  console.log('✓ Logged in\n');

  const auth = { Authorization: `Bearer ${token}`, 'X-User-Id': 'fix-script', 'X-User-Role': 'HEAD_OFFICE_ADMIN' };

  // Fetch categories + all items
  const categories = await api('/v1/menu/categories', { headers: auth });
  const allItems   = await getAllItems(auth);

  console.log('── Current categories ───────────────────────────────────────');
  for (const cat of categories) {
    const items = allItems.filter(i => i.categoryId === cat.id);
    console.log(`  [${cat.id}] "${cat.name}" — ${items.length} items`);
    items.forEach(i => console.log(`      • ${i.name}`));
  }
  console.log('');

  // ── Step 1: Find and merge duplicate categories ───────────────────────────
  // Group by normalised name (lowercase, trim)
  const byName = {};
  for (const cat of categories) {
    const key = cat.name.trim().toLowerCase();
    if (!byName[key]) byName[key] = [];
    byName[key].push(cat);
  }

  for (const [key, dupes] of Object.entries(byName)) {
    if (dupes.length < 2) continue;

    // Keep the one with the most items; merge others into it
    const sorted = dupes.sort((a, b) => {
      const aCount = allItems.filter(i => i.categoryId === a.id).length;
      const bCount = allItems.filter(i => i.categoryId === b.id).length;
      return bCount - aCount;
    });

    const keeper = sorted[0];
    const toRemove = sorted.slice(1);
    console.log(`⚠ Duplicate category: "${keeper.name}" — keeping [${keeper.id}], merging ${toRemove.length} duplicate(s)`);

    for (const dup of toRemove) {
      const dupItems = allItems.filter(i => i.categoryId === dup.id);
      // Move each item to the keeper category
      for (const item of dupItems) {
        await api(`/v1/menu/items/${item.id}`, {
          method: 'PUT',
          headers: auth,
          body: JSON.stringify({ categoryId: keeper.id }),
        });
        console.log(`  ↳ Moved "${item.name}" → "${keeper.name}"`);
      }
      // Note: category delete endpoint may not exist — deactivate if possible, skip if not
      console.log(`  ℹ Duplicate category [${dup.id}] "${dup.name}" is now empty. Delete it manually if needed via the admin UI.`);
    }
    console.log('');
  }

  // ── Step 2: Fix the Salad category ───────────────────────────────────────
  const saladCat = categories.find(c => c.name.trim().toLowerCase().includes('salad'));
  if (!saladCat) {
    console.log('⚠ No "Salad" category found — skipping salad fix.');
  } else {
    console.log(`\n→ Fixing Salad category: "${saladCat.name}" [${saladCat.id}]`);

    // Delete all current items in Salad
    const saladItems = allItems.filter(i => i.categoryId === saladCat.id);
    console.log(`  Removing ${saladItems.length} existing items…`);
    for (const item of saladItems) {
      await api(`/v1/menu/items/${item.id}`, { method: 'DELETE', headers: auth });
      console.log(`  ✗ Deleted "${item.name}"`);
    }

    // Add real salad items
    console.log(`  Adding ${SALAD_ITEMS.length} real salad items…`);
    for (const item of SALAD_ITEMS) {
      await api('/v1/menu/items', {
        method: 'POST',
        headers: auth,
        body: JSON.stringify({
          name:        item.name,
          description: item.description,
          categoryId:  saladCat.id,
          basePrice:   item.price,
          imageUrl:    item.image,
        }),
      });
      console.log(`  ✓ Added "${item.name}"`);
    }
    console.log('✓ Salad category fixed\n');
  }

  console.log('✅ Done!');
}

main().catch(err => {
  console.error('\n❌ Error:', err.message);
  process.exit(1);
});
