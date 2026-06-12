# ⚽ 2026 世界杯预测器 (World Cup 2026 Predictor)

一个**可一键部署**的单页应用：用基于球队实力评分的**蒙特卡洛模拟**预测 2026 世界杯的
夺冠 / 出线概率，并用 **Claude** 为每一场比赛**实时生成「为什么这样预测」的理由**。

- 🏆 **夺冠概率榜** —— 8000 次整届赛事模拟，给出每队夺冠 / 出线 / 四强概率
- 📅 **逐场胜平负预测** —— 全部 72 场小组赛的胜 / 平 / 负概率
- 💬 **Claude 实时解读** —— 点「查看理由」，由 `claude-haiku-4-5` 结合评分差、主场、概率生成中文分析
- 🔄 **自动刷新** —— 页面每 60 秒重新拉取预测；模型结果带 5 分钟服务端缓存
- 🧩 **零配置可跑** —— 不配 API Key 也能部署：解读会自动回退到「统计模板」文案

## 它是怎么预测的

1. **实力评分**：每支球队有一个近似 Elo 量纲的评分（`lib/data.mjs`）。
2. **单场概率**：用 Elo 公式把评分差转成期望胜率，再拆成「胜 / 平 / 负」
   （平局概率在势均力敌时最高，实力悬殊时趋近 0）；东道主有小幅主场加成。
3. **蒙特卡洛模拟**：把整届赛事（12 组小组赛 → 8 个最佳第三名 → 32 强单淘汰）
   随机模拟 8000 次，统计每队走到各轮的频率，得到夺冠 / 出线等概率。
4. **理由生成**：把某场比赛的量化要素（评分差、主客场、胜平负概率）交给 Claude，
   生成 2-3 句自然语言解读。没有 API Key 时用纯统计模板兜底。

> ⚠️ **关于数据**：`lib/data.mjs` 里的分组与评分是一份**合理的近似种子**，
> 便于程序立即可跑，**并非官方抽签结果**。想更准就把它替换成官方分组 /
> 最新 FIFA 排名 / Elo —— 只改这一个文件，引擎会自动重算。

## 目录结构

```
.
├── index.html                  # 前端单页（仪表盘）
├── lib/
│   ├── data.mjs                # ⭐ 球队 / 分组 / 评分（在这里编辑数据）
│   ├── predictor.mjs           # 概率模型 + 蒙特卡洛模拟引擎
│   └── service.mjs             # 预测 / 解读服务逻辑（含缓存、Claude 调用）
├── api/                        # Vercel Serverless Functions
│   ├── predict.js              # GET /api/predict
│   └── reasoning.js            # GET /api/reasoning?home=..&away=..
├── netlify/functions/          # Netlify Functions（备选平台）
│   ├── predict.mjs
│   └── reasoning.mjs
├── vercel.json · netlify.toml · package.json
```

## API

| 方法 | 路径 | 作用 |
|------|------|------|
| `GET` | `/api/predict` | 返回夺冠 / 出线概率 + 全部小组赛预测 |
| `GET` | `/api/reasoning?home=阿根廷&away=哥伦比亚` | 返回该场比赛的 Claude 解读（或统计兜底） |

## 部署到 Vercel（推荐）

1. 把本仓库推到 GitHub。
2. 打开 https://vercel.com → **Add New… → Project** → 选择本仓库。
3. Framework Preset 选 **Other**，**不用**配置 Build/Output。
4.（可选，强烈建议）在 **Settings → Environment Variables** 添加
   `ANTHROPIC_API_KEY`，这样「查看理由」就由真正的 Claude 生成。
5. 点击 **Deploy**。

> 不配 `ANTHROPIC_API_KEY` 也能部署成功，只是解读用统计模板代替。

## 部署到 Netlify（备选）

1. https://app.netlify.com → **Add new site → Import an existing project** → 选本仓库。
2. Build command 留空，Publish directory 填 `.`（`netlify.toml` 已配置好）。
3.（可选）在 **Site settings → Environment variables** 添加 `ANTHROPIC_API_KEY`。
4. 点击 **Deploy**。

## 本地预览

```bash
npm install            # 安装 @anthropic-ai/sdk
npx vercel dev         # http://localhost:3000，含 /api
```

设置 Claude 解读（可选）：

```bash
export ANTHROPIC_API_KEY=sk-ant-...
npx vercel dev
```

## 自定义

- **改数据 / 提高准确度**：编辑 `lib/data.mjs`（分组、评分、东道主、主场加成）。
- **改模型参数**：`lib/predictor.mjs` 里的平局系数、模拟次数等。
- **改解读风格 / 模型**：`lib/service.mjs` 里的 system 提示词与 `model` 字段。
