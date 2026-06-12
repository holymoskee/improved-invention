// 世界杯预测引擎：基于评分的概率模型 + 蒙特卡洛模拟。
// 纯函数、无外部依赖，Vercel / Netlify 两端共用。

import { TOURNAMENT, GROUPS, GROUP_KEYS } from "./data.mjs";

// ── 单场比赛的胜/平/负概率（含平局，用于小组赛）──────────────────
// e = A 队的「期望得分占比」(0..1)，由 Elo 差推导。
// 平局概率在势均力敌时最大（约 0.27），实力悬殊时趋近 0。
export function outcomeProbs(ratingA, ratingB, { homeAdvA = 0, homeAdvB = 0 } = {}) {
  const diff = ratingA + homeAdvA - (ratingB + homeAdvB);
  const e = 1 / (1 + Math.pow(10, -diff / 400)); // A 的期望得分占比
  const pDraw = 0.27 * (1 - Math.abs(2 * e - 1));
  let pWin = e - pDraw / 2;
  let pLoss = 1 - e - pDraw / 2;
  // 数值保护
  pWin = Math.max(0, pWin);
  pLoss = Math.max(0, pLoss);
  const s = pWin + pDraw + pLoss;
  return { pWin: pWin / s, pDraw: pDraw / s, pLoss: pLoss / s };
}

// ── 淘汰赛：无平局，返回 A 队晋级概率 ────────────────────────────
export function advanceProb(ratingA, ratingB, { homeAdvA = 0, homeAdvB = 0 } = {}) {
  const diff = ratingA + homeAdvA - (ratingB + homeAdvB);
  return 1 / (1 + Math.pow(10, -diff / 400));
}

function hostAdv(team) {
  return team.host ? TOURNAMENT.hostBonus : 0;
}

// ── 生成全部小组赛赛程（72 场）含日期与预测概率 ──────────────────
// 标准轮转：MD1 (1v2,3v4) / MD2 (1v3,4v2) / MD3 (4v1,2v3)
const ROUNDS = [
  [[0, 1], [2, 3]],
  [[0, 2], [3, 1]],
  [[3, 0], [1, 2]],
];

function isoDate(y, m, d) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function generateFixtures() {
  const fixtures = [];
  GROUP_KEYS.forEach((gk, gi) => {
    const teams = GROUPS[gk];
    ROUNDS.forEach((round, ri) => {
      // 近似日期：MD1 6/12-17，MD2 6/18-23，MD3 6/24-27
      const day = [12 + (gi % 6), 18 + (gi % 6), 24 + (gi % 4)][ri];
      round.forEach(([ia, ib]) => {
        const a = teams[ia];
        const b = teams[ib];
        const p = outcomeProbs(a.rating, b.rating, {
          homeAdvA: hostAdv(a),
          homeAdvB: hostAdv(b),
        });
        fixtures.push({
          group: gk,
          matchday: ri + 1,
          date: isoDate(2026, 6, day),
          home: a.name,
          away: b.name,
          ratingHome: a.rating,
          ratingAway: b.rating,
          probs: { home: p.pWin, draw: p.pDraw, away: p.pLoss },
        });
      });
    });
  });
  fixtures.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0));
  return fixtures;
}

// ── 蒙特卡洛：模拟整届赛事 N 次，聚合各队概率 ────────────────────
function pick(probs, r) {
  // probs: [pWin, pDraw, pLoss] → 0/1/2
  if (r < probs[0]) return 0;
  if (r < probs[0] + probs[1]) return 1;
  return 2;
}

function simulateGroup(teams, rnd) {
  const pts = [0, 0, 0, 0];
  const adv = teams.map(hostAdv);
  for (const round of ROUNDS) {
    for (const [ia, ib] of round) {
      const p = outcomeProbs(teams[ia].rating, teams[ib].rating, {
        homeAdvA: adv[ia],
        homeAdvB: adv[ib],
      });
      const o = pick([p.pWin, p.pDraw, p.pLoss], rnd());
      if (o === 0) pts[ia] += 3;
      else if (o === 1) {
        pts[ia] += 1;
        pts[ib] += 1;
      } else pts[ib] += 3;
    }
  }
  // 排名：积分为主，评分+随机作平局裁决（近似净胜球）
  const ranked = teams
    .map((t, i) => ({ t, i, key: pts[i] * 1000 + t.rating / 100 + rnd() }))
    .sort((a, b) => b.key - a.key);
  return ranked.map((x, rank) => ({
    team: x.t,
    points: pts[x.i],
    rank, // 0=第一 1=第二 2=第三 3=第四
    tiebreak: x.key,
  }));
}

export function runMonteCarlo(iterations = 8000, seed = 1) {
  // 简单可复现的 PRNG（mulberry32）
  let s = seed >>> 0;
  const rnd = () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const stats = new Map(); // name → counters
  const ensure = (name, rating) => {
    if (!stats.has(name))
      stats.set(name, {
        name,
        rating,
        groupWin: 0,
        advance: 0,
        r16: 0,
        qf: 0,
        sf: 0,
        final: 0,
        champion: 0,
      });
    return stats.get(name);
  };
  // 预登记所有队
  GROUP_KEYS.forEach((gk) => GROUPS[gk].forEach((t) => ensure(t.name, t.rating)));

  for (let it = 0; it < iterations; it++) {
    const firsts = [];
    const seconds = [];
    const thirds = [];
    for (const gk of GROUP_KEYS) {
      const r = simulateGroup(GROUPS[gk], rnd);
      ensure(r[0].team.name).groupWin++;
      ensure(r[0].team.name).advance++;
      ensure(r[1].team.name).advance++;
      firsts.push(r[0].team);
      seconds.push(r[1].team);
      thirds.push({ team: r[2].team, points: r[2].points, key: r[2].tiebreak });
    }
    // 8 个最佳第三名
    thirds.sort((a, b) => b.points - a.points || b.key - a.key);
    const bestThirds = thirds.slice(0, 8).map((x) => x.team);
    bestThirds.forEach((t) => ensure(t.name).advance++);

    // 32 强种子排序：小组第一 > 第二 > 最佳第三，组内按评分
    const byRating = (a, b) => b.rating - a.rating;
    const seeds = [
      ...firsts.sort(byRating),
      ...seconds.sort(byRating),
      ...bestThirds.sort(byRating),
    ];
    // 单淘汰括号：i vs (31-i)，强弱交错
    let bracket = [];
    for (let i = 0; i < 16; i++) bracket.push([seeds[i], seeds[31 - i]]);

    const roundNames = ["r16", "qf", "sf", "final"];
    // 逐轮模拟：32 强 → 16 → 8 → 4 → 2 → 冠军
    let round = bracket; // 16 场对阵
    let stageIdx = 0;
    while (round.length >= 1) {
      const winners = [];
      for (const [a, b] of round) {
        if (!b) {
          winners.push(a);
          continue;
        }
        const pa = advanceProb(a.rating, b.rating, {
          homeAdvA: hostAdv(a),
          homeAdvB: hostAdv(b),
        });
        winners.push(rnd() < pa ? a : b);
      }
      // 本轮胜者进入下一阶段
      const stage = roundNames[stageIdx];
      if (stage) winners.forEach((t) => ensure(t.name)[stage]++);
      if (round.length === 1) {
        ensure(winners[0].name).champion++;
        break;
      }
      // 配对下一轮
      const next = [];
      for (let i = 0; i < winners.length; i += 2)
        next.push([winners[i], winners[i + 1]]);
      round = next;
      stageIdx++;
    }
  }

  const out = [...stats.values()].map((x) => ({
    name: x.name,
    rating: x.rating,
    groupWinPct: x.groupWin / iterations,
    advancePct: x.advance / iterations,
    quarterPct: x.qf / iterations,
    semiPct: x.sf / iterations,
    finalPct: x.final / iterations,
    championPct: x.champion / iterations,
  }));
  out.sort((a, b) => b.championPct - a.championPct);
  return out;
}

// ── 组装完整预测结果（供 /api/predict）────────────────────────────
export function buildPrediction({ iterations = 8000 } = {}) {
  const teams = runMonteCarlo(iterations);
  const fixtures = generateFixtures();
  return {
    tournament: TOURNAMENT,
    generatedAt: new Date().toISOString(),
    iterations,
    teams, // 已按夺冠概率排序
    fixtures, // 全部小组赛，已按日期排序
  };
}

// ── 为某场比赛汇总「理由要素」（供 reasoning 提示词 / 兜底文案）────
export function matchFactors(homeName, awayName) {
  const all = [];
  GROUP_KEYS.forEach((gk) =>
    GROUPS[gk].forEach((t) => all.push({ ...t, group: gk })),
  );
  const a = all.find((t) => t.name === homeName);
  const b = all.find((t) => t.name === awayName);
  if (!a || !b) return null;
  const p = outcomeProbs(a.rating, b.rating, {
    homeAdvA: hostAdv(a),
    homeAdvB: hostAdv(b),
  });
  return {
    home: { name: a.name, rating: a.rating, host: !!a.host, group: a.group },
    away: { name: b.name, rating: b.rating, host: !!b.host, group: b.group },
    ratingDiff: a.rating - b.rating,
    probs: { home: p.pWin, draw: p.pDraw, away: p.pLoss },
  };
}
