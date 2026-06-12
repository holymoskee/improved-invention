// Netlify Function：GET /api/reasoning?home=...&away=...
import { getReasoning } from "../../lib/service.mjs";

export const handler = async (event) => {
  const q = event.queryStringParameters || {};
  const { status, body } = await getReasoning(q.home, q.away);
  return {
    statusCode: status,
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  };
};
