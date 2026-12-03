# MetroMap

Jargon-free indoor wayfinding for Pune Metro.

## The problem

Pune Metro's District Court interchange connects three lines across several levels. First-time riders, tourists and senior citizens struggle to work out where they are and where to go next: station signs use words like "mezzanine" and "concourse", and lift labels are confusing. MetroMap gives one clear, plain-language route at a time, with a one-tap Lift-First Mode for people who prefer lifts over stairs and escalators.

Phase 2 adds a camera copilot: snap a signboard, lift panel (`M3`, `C`, `P`) or QR ticket and Gemini identifies the station and floor, then returns a route in English, Marathi or Hindi. If the signal drops or Gemini takes more than 5 seconds, the app falls back to a local route graph and a "What's in front of you?" picker, so it still works underground.

## Tech stack

- **Client:** React 18, TypeScript, Vite, Tailwind CSS, `vite-plugin-pwa`, `browser-image-compression`, Web Speech API
- **Server:** Node.js, Express, TypeScript, `@google/genai` (`gemini-2.5-flash`), `helmet`, `express-rate-limit`, `node-cache`
- **Deployment:** multi-stage Docker image for Google Cloud Run; serves the built client and exposes port 8080

## Project layout

```
client/
  src/App.tsx                 landing screen and route flow
  src/components/             MapViewer, CameraModal, VoiceButton
  src/utils/offline.ts        localStorage cache + 5s/offline fallback
  src/data/stations.json      local route graph, floors and landmarks
  public/maps/                District Court (5 levels) + Swargate floor SVGs
server/
  index.ts                    Express server, security, rate limit, cache
  gemini.ts                   Gemini Vision prompt and /api/navigate handler
Dockerfile                    builds client/dist + server/dist, runs the server
```

## Local development

Requires Node.js 20 or newer and a Gemini API key for AI routes.

```bash
npm install
export GEMINI_API_KEY=your-key-here   # Windows: set GEMINI_API_KEY=your-key-here
npm run dev                            # Vite on :5173, Express on :8080
```

Without a key, `/api/navigate` returns 503 and the client automatically uses offline routes.

## Production

```bash
npm install
npm run build        # builds client/dist (including service worker) and compiles server/dist
npm start            # Express serves the built app on :8080
```

- `GET /api/health` returns `{"status":"ok"}`.
- `POST /api/navigate` accepts `{ imageBase64?, query?, destination, liftFirst, language }` and returns the plain-language route JSON. It is limited to 15 requests per minute per IP; identical text queries are cached for 1 hour.

## Docker / Cloud Run

```bash
docker build -t metromap .
docker run -p 8080:8080 -e GEMINI_API_KEY=your-key-here metromap
```

The container listens on `PORT` (default `8080`) and takes `GEMINI_API_KEY` from the runtime environment:

```bash
gcloud run deploy metromap --source . --max-instances=10 --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=your-key-here
```
