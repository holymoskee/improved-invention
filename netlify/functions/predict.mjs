// Netlify Function：GET /api/predict
import { getPrediction } from "../../lib/service.mjs";

export const handler = async () => {
  try {
    const data = getPrediction();
    return {
      statusCode: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=60",
      },
      body: JSON.stringify(data),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: String(err?.message || err) }) };
  }
};
