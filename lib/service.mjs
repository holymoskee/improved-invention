// 平台无关的服务逻辑：预测 + 解读（含 /tmp 缓存与 Claude 调用）。
// Vercel (api/*.js) 与 Netlify (netlify/functions/*) 两端共用，避免重复。
import { readFileSync, writeFileSync } from "node:fs";
import { buildPrediction, matchFactors } from "./predictor.mjs";

const PREDICT_CACHE = "/tmp/wc-predict.json";
const PREDICT_TTL = 5 * 60 * 1000;
const REASON_TTL = 30 * 60 * 1000;

export function getPrediction() {
  try {
    const raw = JSON.parse(readFileSync(PREDICT_CACHE, "utf8"));
    if (Date.now() - new Date(raw.generatedAt).getTime() < PREDICT_TTL) return raw;
  } catch {
    /* 无缓存或过期 */
  }
  const data = buildPrediction({ iterations: 8000 });
  try {
    writeFileSync(PREDICT_CACHE, JSON.stringify(data));
  } catch {
    /* /tmp 不可写 */
  }
  return data;
}

const pct = (x) => Math.round(x * 100);

function fallbackReasoning(f) {
  const { home, away, ratingDiff, probs } = f;
  const fav = probs.home >= probs.away ? home : away;
  const favP = probs.home >= probs.away ? probs.home : probs.away;
  const gap = Math.abs(ratingDiff);
  const strength =
    gap > 200 ? "明显" : gap > 100 ? "一定" : gap > 40 ? "微弱" : "几乎可以忽略的";
  const hostLine = home.host
    ? `${home.name}坐拥主场之利，模型为其叠加了小幅加成。`
    : away.host
      ? `${away.name}享有主场优势。`
      : "本场为中立场地。";
  return (
    `模型给出${fav.name}约 ${pct(favP)}% 的胜率、平局约 ${pct(probs.draw)}%。` +
    `两队实力评分相差约 ${gap} 分（${strength}差距），因此${fav.name}被看好。` +
    hostLine +
    `（该解读由评分与赛制模型自动生成。）`
  );
}

async function claudeReasoning(f) {
  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic(); // 读取 ANTHROPIC_API_KEY
  const system =
    "你是一名世界杯足球数据分析师。根据下面提供的量化要素，用简体中文写 2-3 句话，" +
    "解释模型为什么这样预测。要点要结合：实力评分差、主/客场、胜平负概率、以及球队的总体实力背景。" +
    "语气专业、自然、口语化一点。不要编造具体的伤病、首发或新闻（数据里没有这些）。只输出解读文字，不要列表、不要前缀。";
  const u =
    `比赛：${f.home.name}（评分 ${f.home.rating}${f.home.host ? "，东道主" : ""}，${f.home.group} 组）` +
    ` vs ${f.away.name}（评分 ${f.away.rating}${f.away.host ? "，东道主" : ""}，${f.away.group} 组）。\n` +
    `模型概率：${f.home.name}胜 ${pct(f.probs.home)}%、平 ${pct(f.probs.draw)}%、${f.away.name}胜 ${pct(f.probs.away)}%。\n` +
    `评分差：${f.ratingDiff}（正数代表主队更强）。`;
  const msg = await client.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 400,
    system,
    messages: [{ role: "user", content: u }],
  });
  return msg.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();
}

function reasonCachePath(home, away) {
  const key = `${home}__${away}`.replace(/[^\p{L}\p{N}_]/gu, "");
  return `/tmp/wc-reason-${key}.json`;
}

// 返回 { status, body }
export async function getReasoning(home, away) {
  if (!home || !away) return { status: 400, body: { error: "缺少 home / away 参数" } };
  const f = matchFactors(home, away);
  if (!f) return { status: 404, body: { error: "未找到对应球队" } };

  const path = reasonCachePath(home, away);
  try {
    const raw = JSON.parse(readFileSync(path, "utf8"));
    if (Date.now() - raw.ts < REASON_TTL) return { status: 200, body: raw };
  } catch {
    /* 无缓存 */
  }

  let reasoning, source;
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      reasoning = await claudeReasoning(f);
      source = "claude";
    } catch (err) {
      reasoning = fallbackReasoning(f);
      source = "fallback";
      console.error("Claude 调用失败，回退模板：", err?.message || err);
    }
  } else {
    reasoning = fallbackReasoning(f);
    source = "fallback";
  }

  const payload = { home, away, reasoning, source, factors: f, ts: Date.now() };
  try {
    writeFileSync(path, JSON.stringify(payload));
  } catch {
    /* 忽略 */
  }
  return { status: 200, body: payload };
}
