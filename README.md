# CareerPath_UI

Student Career & Placement Portal UI (React + TypeScript + Vite + Tailwind CSS).

## Local Development

**Prerequisites:** Node.js `24.x` (or `>=22.12.0`) and `npm`

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run typecheck, unit tests, or production build:
   ```bash
   npm run lint
   npm run build
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Deployment

### Vercel
Configured via [vercel.json](./vercel.json):
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Rewrite:** `/(.*)` -> `/index.html`

### Render (Static Site)
Configured via [render.yaml](./render.yaml) (or manually in the Render dashboard):
- **Build Command:** `npm ci && npm run build`
- **Publish Directory:** `dist`
- **Rewrite Rule:** `/*` -> `/index.html` (Action: `Rewrite`)
