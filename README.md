# Decision Flow — AI Workflow Studio

A visual AI decision workflow editor built with React, TypeScript, React Flow, Inngest, and the OpenAI SDK.

## Phase status

- **Phase 1 — Setup:** React/Vite/TypeScript app, React Flow, Inngest SDK and dev-server script, OpenAI SDK, shadcn/ui + Tailwind v4 configuration, environment template, README, and server scaffold.
- **Phase 2 — Foundations:** interactive React Flow canvas, add/select/move/delete decision nodes, editable node names and prompts, YES/NO source handles and labeled edges, localStorage persistence, JSON export.

## Requirements

- Node.js 20.19+ (or 22.12+)
- npm 10+

## Getting started

```bash
npm install
cp .env.example .env
npm run dev
```

Frontend: http://localhost:5173

### Inngest dev server + API

In separate terminals:

```bash
npm run server
npm run inngest:dev
```

Inngest Dev Server: http://localhost:8288
API health check: http://localhost:3001/api/health
Inngest endpoint: http://localhost:3001/api/inngest

The starter Inngest function responds to `workflow/health.check`. The OpenAI SDK is installed and the server-side API key slot is configured, but model-backed decision execution is intentionally a later phase; Phase 2 is the editor and graph foundation.

## Editor usage

1. Click **Add decision** to create a decision node.
2. Select a node to edit its name and AI prompt in the Inspector.
3. Drag from the green YES or red NO handle at the bottom of a node to another node's top handle.
4. Move nodes, zoom, pan, and delete selected nodes with Backspace/Delete.
5. Graph state is saved automatically in browser localStorage. Use **Export JSON** to download the current graph.

## Environment variables

Copy `.env.example` to `.env`. Keep `OPENAI_API_KEY`, `INNGEST_EVENT_KEY`, and `INNGEST_SIGNING_KEY` server-side only. Do not add the `VITE_` prefix to secrets.

## Notes

- The root directory is the canonical application. `app-name/` and `my-react-flow-app/` are retained as the original starter experiments and are not used by the root scripts.
- `components.json` and Tailwind v4 configure shadcn/ui. Add individual components with the shadcn CLI when needed.
