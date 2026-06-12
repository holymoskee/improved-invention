// GET /api/reasoning?home=阿根廷&away=哥伦比亚 —— 用 Claude 生成预测理由（Vercel）。
// 未配置 ANTHROPIC_API_KEY 时自动回退到统计模板文案。
import { getReasoning } from "../lib/service.mjs";

export default async function handler(req, res) {
  const url = new URL(req.url, "http://localhost");
  const { status, body } = await getReasoning(
    url.searchParams.get("home"),
    url.searchParams.get("away"),
  );
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.status(status).end(JSON.stringify(body));
}
