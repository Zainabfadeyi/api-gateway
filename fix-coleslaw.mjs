#!/usr/bin/env node
// Finds the Coleslaw menu item and updates its image URL

const BASE_URL = 'https://api.foodchain.live';
const EMAIL    = 'admin@demo.com';
const PASSWORD = 'Demo@1234';

// Different coleslaw image
const NEW_IMAGE = 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&auto=format&fit=crop&q=80';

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

async function main() {
  const loginRes = await api('/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  const token = loginRes?.token ?? loginRes?.accessToken ?? loginRes?.data?.token;
  const auth = { Authorization: `Bearer ${token}`, 'X-User-Id': 'fix-script', 'X-User-Role': 'HEAD_OFFICE_ADMIN' };

  // Find coleslaw across all pages
  let page = 0, coleslaw = null;
  while (!coleslaw) {
    const res = await api(`/v1/menu/items?page=${page}&size=100`, { headers: auth });
    const content = res?.content ?? res;
    if (!Array.isArray(content) || content.length === 0) break;
    coleslaw = content.find(i => i.name.toLowerCase().includes('coleslaw'));
    if (res?.last ?? content.length < 100) break;
    page++;
  }

  if (!coleslaw) {
    console.log('❌ Coleslaw item not found');
    return;
  }

  console.log(`Found: "${coleslaw.name}" [${coleslaw.id}] — updating image…`);
  await api(`/v1/menu/items/${coleslaw.id}`, {
    method: 'PUT',
    headers: auth,
    body: JSON.stringify({ imageUrl: NEW_IMAGE }),
  });
  console.log('✅ Coleslaw image updated');
}

main().catch(err => { console.error('❌', err.message); process.exit(1); });
