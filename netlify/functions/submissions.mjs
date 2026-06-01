// Netlify Function (v2) mirroring api/submissions.js for Netlify deploys.
// Uses an ephemeral /tmp JSON file — no provisioning needed, good for testing.
import { readFile, writeFile } from 'node:fs/promises';

const TMP_FILE = '/tmp/submissions.json';

async function loadAll() {
  try {
    return JSON.parse(await readFile(TMP_FILE, 'utf8'));
  } catch {
    return [];
  }
}

async function saveAll(items) {
  await writeFile(TMP_FILE, JSON.stringify(items), 'utf8');
}

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json',
};

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors });
  }

  try {
    if (req.method === 'GET') {
      const items = await loadAll();
      return new Response(JSON.stringify({ items, storage: 'tmp' }), { status: 200, headers: cors });
    }

    if (req.method === 'POST') {
      let body = {};
      try {
        body = await req.json();
      } catch {
        body = {};
      }
      const name = String(body.name ?? '').trim().slice(0, 80);
      const message = String(body.message ?? '').trim().slice(0, 500);
      if (!name && !message) {
        return new Response(JSON.stringify({ ok: false, error: '请至少填写一个字段' }), { status: 400, headers: cors });
      }
      const items = await loadAll();
      const item = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name,
        message,
        createdAt: new Date().toISOString(),
      };
      items.push(item);
      await saveAll(items.slice(-200));
      return new Response(JSON.stringify({ ok: true, item, storage: 'tmp' }), { status: 201, headers: cors });
    }

    return new Response(JSON.stringify({ ok: false, error: 'Method Not Allowed' }), { status: 405, headers: cors });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err?.message || err) }), { status: 500, headers: cors });
  }
};
