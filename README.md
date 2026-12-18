# barryhuong.com

Personal portfolio website for **Barry** (`@ybrllk`), a Kuala Lumpur-based Software Engineering undergraduate at UTAR.

Live site: **[barryhuong.com](https://barryhuong.com/)**

## Featured Work

- **[ClashFree](https://github.com/ybrllk/clashfree)** ([live](https://clashfree.barryhuong.com/)) — Local-first UTAR university timetable planner with a 16-bit week-mask clash engine, Web Worker MRV solver, PDF/OCR import, `.ics` export, QR friend overlays, and a Manifest V3 Chrome/Edge companion extension.
- **[Collar (`desk-pet`)](https://github.com/ybrllk/desk-pet)** ([releases](https://github.com/ybrllk/desk-pet/releases)) — Cross-platform Electron pixel black cat desktop pet with zero runtime dependencies, gravity physics, 21 animated states, and AI agent webhook hooks.
- **[Research Agent](https://github.com/ybrllk/research-agent)** — CLI multi-step AI research assistant built on a Planner → Researcher → Responder LangGraph state graph powered by Groq Llama 3.3 70B.
- **[SkillExpert](https://github.com/ybrllk/UECS2094---SkillExpert-Skills-Trading-Platform)** — Framework-free PHP 8 + MySQL/MariaDB peer-to-peer skills exchange platform built with a Post/Redirect/Get architecture.

## Architecture

The site pairs a dependency-free static frontend with a Cloudflare Worker backend (`src/index.ts`):

- **Frontend (`index.html`, `styles.css`, `script.js`, `assets/`)**: Semantic HTML, CSS, vanilla JavaScript, and interactive workspace showcase.
- **Worker API (`src/index.ts`)**:
  - `GET /api/config` — Returns the public Cloudflare Turnstile sitekey.
  - `POST /api/contact` — Validates form fields and honeypot input, verifies the Turnstile token via Cloudflare Siteverify, and delivers messages using Cloudflare Email Sending (`env.EMAIL`).
  - All other routes fall back to static assets (`env.ASSETS`).

## Project Structure

```text
.
├── assets/                 # Showcase imagery
├── scripts/
│   └── build-assets.mjs    # Copies static assets into ./dist
├── src/
│   └── index.ts            # Cloudflare Worker entrypoint (/api/config, /api/contact)
├── index.html
├── styles.css
├── script.js
├── wrangler.jsonc          # Cloudflare Worker, Assets, Email Sending & Turnstile config
├── .dev.vars.example       # Local Turnstile testing environment variables
└── package.json
```

## Local Development

```bash
npm install
cp .dev.vars.example .dev.vars
npm run dev
```

On Windows PowerShell:

```powershell
Copy-Item .dev.vars.example .dev.vars
npm run dev
```

### Other Scripts

- `npm run build` — Builds static assets into `./dist`.
- `npm run typecheck` — Runs TypeScript checks (`tsc --noEmit`).
- `npm run types` — Regenerates `worker-configuration.d.ts` via Wrangler.
- `npm run deploy` — Builds assets and deploys to Cloudflare Workers.
