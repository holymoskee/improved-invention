// Serverless API for form submissions.
//
// Storage strategy (zero-config first):
//   1. If Vercel KV / Upstash env vars are present, use the KV REST API so data
//      persists across deploys and instances.
//   2. Otherwise fall back to a JSON file in /tmp. This requires NO provisioning
//      and works for functional testing, but is ephemeral: data lives only as
//      long as the warm serverless instance does. Submit-then-read on the same
//      page works fine; data may reset after the function goes cold.
//
// Endpoints:
//   GET  /api/submissions  -> { items: [...] }
//   POST /api/submissions  -> { ok: true, item: {...} }  body: { name, message }

import { readFile, writeFile } from 'node:fs/promises';

const TMP_FILE = '/tmp/submissions.json';
const KV_URL = process.env.KV_REST_API_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN;
const KV_KEY = 'submissions';
const useKV = Boolean(KV_URL && KV_TOKEN);

async function kvGet() {
  const res = await fetch(`${KV_URL}/get/${KV_KEY}`, {
    headers: { Authorization: `Bearer ${KV_TOKEN}` },
  });
  if (!res.ok) return [];
  const data = await res.json();
  if (!data || data.result == null) return [];
  try {
    return JSON.parse(data.result);
  } catch {
    return [];
  }
}

async function kvSet(items) {
  await fetch(`${KV_URL}/set/${KV_KEY}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(items),
  });
}

async function fileGet() {
  try {
    const raw = await readFile(TMP_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function fileSet(items) {
  await writeFile(TMP_FILE, JSON.stringify(items), 'utf8');
}

async function loadAll() {
  return useKV ? kvGet() : fileGet();
}

async function saveAll(items) {
  return useKV ? kvSet(items) : fileSet(items);
}

export default async function handler(req, res) {
  // CORS — harmless and convenient if the page is served from another origin.
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  try {
    if (req.method === 'GET') {
      const items = await loadAll();
      res.status(200).json({ items, storage: useKV ? 'kv' : 'tmp' });
      return;
    }

    if (req.method === 'POST') {
      // Body may already be parsed (Vercel) or arrive as a raw string.
      let body = req.body;
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body || '{}');
        } catch {
          body = {};
        }
      }
      body = body || {};

      const name = String(body.name ?? '').trim().slice(0, 80);
      const message = String(body.message ?? '').trim().slice(0, 500);

      if (!name && !message) {
        res.status(400).json({ ok: false, error: '请至少填写一个字段 (name 或 message)' });
        return;
      }

      const items = await loadAll();
      const item = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name,
        message,
        createdAt: new Date().toISOString(),
      };
      items.push(item);
      // Keep the list bounded so /tmp never grows without limit.
      const trimmed = items.slice(-200);
      await saveAll(trimmed);

      res.status(201).json({ ok: true, item, storage: useKV ? 'kv' : 'tmp' });
      return;
    }

    res.setHeader('Allow', 'GET, POST, OPTIONS');
    res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}
