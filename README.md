# MetroMap

Jargon-free indoor wayfinding for Pune Metro.

## The problem

Pune Metro's District Court interchange connects three lines across several levels. First-time riders, tourists and senior citizens struggle to work out where they are and where to go next: station signs use words like "mezzanine" and "concourse", and lift labels are confusing. MetroMap gives one clear, plain-language route at a time, with a one-tap Lift-First Mode for people who prefer lifts over stairs and escalators.

This is **Phase 1 — Barebones Registration-Ready MVP**: a mobile-first landing screen, a destination selector, a Lift-First toggle and static step-by-step routes for four destinations. Camera-based detection, voice guidance and multilingual support come later.

## Tech stack

- **Client:** React 18, TypeScript, Vite, Tailwind CSS
- **Server:** Node.js, Express, TypeScript
- **Deployment:** multi-stage Docker image, ready for Google Cloud Run (serves the built client and exposes port 8080)

## Project layout

```
client/   React app and static route data (src/data/stations.json)
server/   Express API and static file server (index.ts)
Dockerfile  Builds client/dist and server/dist, runs the server
```

## Local development

Requires Node.js 20 or newer.

```bash
npm install          # installs both workspaces
npm run dev          # Vite on :5173 and Express on :8080
```

## Production

```bash
npm install
npm run build        # builds client/dist and compiles server/dist
npm start            # Express serves the built app on :8080
```

Check the server with `curl http://localhost:8080/api/health` — it returns `{"status":"ok"}`.

## Docker / Cloud Run

```bash
docker build -t metromap .
docker run -p 8080:8080 metromap
```

The container listens on `PORT` (default `8080`), which is what Cloud Run expects.
