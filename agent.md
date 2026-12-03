# MetroMap — AI Coding Agent Instructions

## 1. Project Overview

**MetroMap** is a mobile-first, offline-capable Progressive Web App (PWA) built for the **Build with Gemini: Pune Metro Edition** hackathon (Urban Mobility track). It acts as an indoor wayfinding and commute copilot for Pune Metro's 3-line network (Purple, Aqua, and Pink lines), with a primary focus on the multi-level **District Court** interchange and **Swargate** station.

### Core Problem

Commuters—especially first-time riders, tourists, and senior citizens—struggle with knowing where they are and where to go next inside multi-level stations due to jargon ("Mezzanine", "Concourse"), confusing lift labels, and separate QR ticketing rules between MahaMetro (Purple/Aqua) and PMRDA (Pink Line).

### Core Solution

1. **"Where Am I?" Visual Wayfinding (Gemini Vision):** Users snap a photo of any signboard, lift panel (`M3`, `C`, `P`), or QR ticket. Gemini identifies their exact floor/station and highlights **one clear route** on custom SVG floor maps.

2. **Multilingual Voice & Accessibility:** Supports Marathi (`mr-IN`), Hindi (`hi-IN`), and English (`en-IN`) via the Web Speech API, with a one-tap **Lift-First / Senior Mode** toggle.

3. **Zero-Signal Underground Fallback:** Routes and SVGs are cached locally (`vite-plugin-pwa` + `localStorage`). If offline or if the API times out (>5s), the app falls back to a local graph lookup in `stations.json` and a 1-tap visual landmark picker.

## 2. Tech Stack & Architecture

* **Monorepo Structure:** Single container deployed to **Google Cloud Run**.

* **Frontend (`/client`):** React 18, TypeScript, Vite, Tailwind CSS, `vite-plugin-pwa`, `browser-image-compression`.

* **Backend (`/server`):** Node.js, Express, TypeScript, `@google/genai` (Gemini 2.5 Flash), `helmet`, `express-rate-limit`, `node-cache`.

* **Maps:** Inline SVG floor plans in `/client/public/maps/` with route paths identified by `id="path-..."` for dynamic CSS highlighting.

* **Data:** Static station & route graph in `/client/src/data/stations.json`.

## 3. Directory Structure

```
metromap/
├── client/
│   ├── public/
│   │   └── maps/               # SVG floor plans (District Court 5 levels + Swargate)
│   ├── src/
│   │   ├── data/stations.json  # Station graph, levels, routes, warnings
│   │   ├── components/         # MapViewer, StepCard, CameraModal, VoiceButton
│   │   ├── utils/offline.ts    # LocalStorage cache + 5s timeout fallback
│   │   └── App.tsx
│   └── vite.config.ts          # Includes vite-plugin-pwa config
├── server/
│   ├── index.ts                # Express server (serves client/dist + /api/navigate)
│   └── gemini.ts               # @google/genai client + structured JSON prompt
├── Dockerfile                  # Multi-stage build for Cloud Run
└── package.json

```

## 4. Strict Engineering & Coding Rules

### Backend (`/server`)

* **Stateless:** Never store user sessions or active routes in server memory.

* **Cloud Run Port:** Always listen on `process.env.PORT || 8080`.

* **Payload Limit:** Configure `app.use(express.json({ limit: '2mb' }))` to safely accept compressed base64 images.

* **Security & Caching:**

  * Use `helmet()` for security headers.

  * Use `express-rate-limit` on `/api/navigate` (max 15 requests/min per IP).

  * Use `node-cache` to cache repeated text/route queries by normalized key (`station:dest:liftFirst`).

* **Gemini Integration:**

  * Always use `@google/genai` with `gemini-2.5-flash`.

  * Always enforce `responseMimeType: "application/json"` so the frontend never receives malformed text.

  * Wrap Gemini calls in a **5-second `AbortController` timeout**; return `503` on timeout so the frontend triggers its offline fallback.

### Frontend (`/client`)

* **Image Compression:** Always compress camera/uploaded photos using `browser-image-compression` (max width \~800px, target \~150 KB) *before* sending to `/api/navigate`.

* **Offline-First:**

  * Save every successful route response to `localStorage` (`metromap_active_route`).

  * If `!navigator.onLine` or `/api/navigate` fails/times out, immediately resolve the route locally using `stations.json`.

* **Accessibility & UX:**

  * Never use jargon like "Mezzanine" or "Concourse" in user-facing step instructions; use plain language (e.g., *"1 floor below street"*).

  * Respect the `liftFirst` boolean in both Gemini prompts and local fallback routing.

  * Keep UI high-contrast and mobile-first.

## 5. Gemini Structured Output Schema

All `/api/navigate` responses must strictly match this TypeScript interface:

```
export interface NavigationResponse {
  detectedStation: "district-court" | "swargate";
  detectedLevel: "L2" | "L1" | "G" | "B1" | "B2";
  plainLanguageLocation: string;
  routeId: string;
  steps: string[];
  warning: string | null;
  feederTip: string | null;
}

```

## 6. Deployment Commands

* **Local Dev:** `npm run dev` (runs Vite client and Express server concurrently).

* **Production Build:** `npm run build` (builds React app into `client/dist` and compiles `server/`).

* **Cloud Run Deploy:**

  ```
  gcloud run deploy metromap \
    --source . \
    --max-instances=10 \
    --allow-unauthenticated
  
  ```