# 全栈示例小应用 (Full-stack Demo)

一个**单页**全栈小应用，所有要素都在一个页面里：

- 📝 一段标题文字
- 🖼️ 一张图片（公开占位素材 `picsum.photos`）
- 🎬 一个可播放的视频（公开占位素材 Big Buck Bunny）
- 🧾 一个表单（输入框 + 提交按钮）——提交后调用后端 API 存储
- ✨ 一个点击有即时反馈的交互按钮
- 📜 一个把后端数据**读回并显示**在页面上的列表

> 附带一个贪吃蛇小游戏，访问 `/snake.html`。

## 目录结构

```
.
├── index.html                     # 前端单页（主页）
├── snake.html                     # 贪吃蛇小游戏（附带）
├── api/
│   └── submissions.js             # 后端 API（Vercel Serverless Function）
├── netlify/
│   └── functions/
│       └── submissions.mjs        # 后端 API（Netlify Function，备选）
├── vercel.json                    # Vercel 配置
├── netlify.toml                   # Netlify 配置（备选）
└── package.json
```

## API 说明

| 方法 | 路径 | 作用 |
|------|------|------|
| `GET`  | `/api/submissions` | 读回全部提交记录 `{ items: [...] }` |
| `POST` | `/api/submissions` | 新增一条记录，body：`{ "name": "...", "message": "..." }` |

## 数据存储

为了**零配置直接部署**，默认把数据写到 Serverless 实例的 `/tmp/submissions.json`：

- ✅ 不需要你创建任何数据库 / 填任何密钥，部署完即可用；
- ✅ 在同一个页面里「提交 → 立刻读回」完全正常，足够测功能；
- ⚠️ 这是**临时存储**：实例冷启动或换实例后数据会清空，不适合长期保存。

### （可选）升级为持久存储 — Vercel KV

如果你希望数据长期保留，在 Vercel 里给项目加一个 **KV / Upstash Redis** 集成，
平台会自动注入这两个环境变量，后端会自动切换到 KV，无需改代码：

- `KV_REST_API_URL`
- `KV_REST_API_TOKEN`

操作：Vercel 项目 → **Storage** → 创建 **KV**（Upstash）→ 连接到本项目 → 重新部署。

---

## 部署到 Vercel（推荐）

你只需要做这几步，**不需要写任何命令**：

1. 把本仓库代码推到 GitHub（已经在 `claude/fullstack-app-form-api-mm7YO` 分支，
   合并到默认分支后更方便，或直接部署该分支）。
2. 打开 https://vercel.com → **Add New… → Project** → 选择本仓库。
3. Framework Preset 选 **Other**（保持默认即可），**不用**配置 Build/Output。
4. 点击 **Deploy**。

部署完成后，Vercel 会给你一个访问地址，形如：

```
https://<你的项目名>.vercel.app
```

打开它就是这个单页应用。API 自动位于：

```
https://<你的项目名>.vercel.app/api/submissions
```

> 命令行方式（可选）：在仓库根目录执行 `npx vercel`（首次需登录），按提示回车即可。

## 部署到 Netlify（备选）

1. 打开 https://app.netlify.com → **Add new site → Import an existing project** → 选本仓库。
2. Build command 留空，Publish directory 填 `.`（`netlify.toml` 里已配置好）。
3. 点击 **Deploy**。

访问地址形如：

```
https://<你的站点名>.netlify.app
```

API 同样在 `/api/submissions`（由 `netlify.toml` 重定向到 Netlify Function）。

---

## 本地预览（可选）

纯静态页面可直接用任意静态服务器预览前端：

```bash
npx serve .          # 然后打开 http://localhost:3000
```

要带后端一起本地跑，用 Vercel CLI：

```bash
npx vercel dev       # 默认 http://localhost:3000，含 /api
```
