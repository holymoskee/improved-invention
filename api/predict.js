// GET /api/predict —— 夺冠/出线概率与全部小组赛预测（Vercel Serverless）。
import { getPrediction } from "../lib/service.mjs";

export default function handler(req, res) {
  try {
    const data = getPrediction();
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.setHeader("cache-control", "public, max-age=60");
    res.status(200).end(JSON.stringify(data));
  } catch (err) {
    res.status(500).json({ error: String(err?.message || err) });
  }
}
