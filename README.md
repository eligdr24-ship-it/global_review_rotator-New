# Global Review Rotator

A polished, mobile-first SaaS MVP for operations teams that need to balance global review assignments across regions, reviewers, and priority levels.

## Product scope

- Responsive dashboard shell with desktop sidebar and mobile drawer navigation
- KPI cards, regional workload visualization, reviewer capacity, and rotation queue
- Mobile-friendly assignment cards in place of cramped tables on small screens
- Accessible modal form for creating new review assignments
- Search, status filtering, CSV export, empty state, loading state, success toast, and recoverable error state
- Local browser persistence for assignments so the MVP works without a backend

## Getting started

```bash
npm install
npm run dev
```

The Vite dev server will print a local URL. The app is designed to work at desktop, tablet, and mobile widths without horizontal scrolling.

## Verification

```bash
npm test
```

`npm test` runs the production build.

## Render deployment

This repository includes `render.yaml` for a static Render deployment.

- Build command: `npm ci && npm run build`
- Publish directory: `dist`
