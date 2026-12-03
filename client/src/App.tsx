import { useEffect, useState } from 'react';
import stationData from './data/stations.json';
import CameraModal from './components/CameraModal';
import MapViewer from './components/MapViewer';
import VoiceButton from './components/VoiceButton';
import {
  labelFor,
  loadSavedRoute,
  localNavigate,
  mapStepsFor,
  quickPickOptions,
  requestRoute,
  saveRoute,
  type Language,
  type NavigationResponse,
} from './utils/offline';

function App() {
  const [destination, setDestination] = useState(stationData.destinations[0].id);
  const [liftFirst, setLiftFirst] = useState(false);
  const [language, setLanguage] = useState<Language>('en');
  const [landmarkId, setLandmarkId] = useState(quickPickOptions[0].id);
  const [route, setRoute] = useState<NavigationResponse | null>(null);
  const [routeDestination, setRouteDestination] = useState(destination);
  const [mapSteps, setMapSteps] = useState(() => mapStepsFor(quickPickOptions[0].id, stationData.destinations[0].id, false));
  const [activeStep, setActiveStep] = useState(0);
  const [selectedLevel, setSelectedLevel] = useState('G');
  const [source, setSource] = useState<'ai' | 'offline' | 'saved'>('offline');
  const [busy, setBusy] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    const saved = loadSavedRoute();
    if (saved) {
      setRoute(saved);
      setSource('saved');
    }
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  const applyRoute = (result: NavigationResponse, from: 'ai' | 'offline' | 'saved', steps = mapStepsFor(landmarkId, destination, liftFirst)) => {
    setRoute(result);
    setRouteDestination(destination);
    setActiveStep(0);
    setSelectedLevel(steps[0]?.level ?? 'G');
    setSource(from);
    // Keep the map steps alongside the response; they drive pins and floor tabs.
    setMapSteps(steps);
  };

  const runNavigation = async (imageBase64?: string, query?: string) => {
    setBusy(true);
    const result = await requestRoute({
      destination,
      liftFirst,
      language,
      ...(imageBase64 ? { imageBase64 } : {}),
      ...(query ? { query } : {}),
    }, landmarkId);
    applyRoute(result.route, result.source);
    setBusy(false);
  };

  const showRoute = () => {
    const location = quickPickOptions.find((item) => item.id === landmarkId)?.label ?? 'the station';
    void runNavigation(undefined, `I am at ${location} and want to go to ${labelFor(destination)}.`);
  };

  const pickLocation = (id: string) => {
    setLandmarkId(id);
    const result = localNavigate(id, destination, liftFirst);
    saveRoute(result);
    applyRoute(result, 'offline', mapStepsFor(id, destination, liftFirst));
  };

  const totalSteps = Math.max(route?.steps.length ?? 0, mapSteps.length, 1);
  const currentMapStep = mapSteps.length ? mapSteps[Math.min(activeStep, mapSteps.length - 1)] : null;
  const currentText = route?.steps[Math.min(activeStep, route.steps.length - 1)] ?? '';

  const nextStep = () => {
    const next = Math.min(activeStep + 1, totalSteps - 1);
    setActiveStep(next);
    const step = mapSteps[Math.min(next, mapSteps.length - 1)];
    if (step) setSelectedLevel(step.level);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-6 px-5 py-10">
        <header>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-yellow-300">MetroMap</h1>
              <p className="mt-1 text-base text-slate-300">Pune Metro Indoor Wayfinding</p>
            </div>
            <span className={`mt-1 rounded-full px-3 py-1 text-xs font-bold ${online ? 'bg-green-400 text-slate-950' : 'bg-amber-300 text-slate-950'}`}>
              {online ? 'Online' : 'Offline'}
            </span>
          </div>
        </header>

        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
          <label htmlFor="destination" className="block text-lg font-semibold">
            Where do you want to go?
          </label>
          <select
            id="destination"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            className="mt-3 w-full rounded-xl border border-slate-500 bg-slate-800 px-4 py-3 text-lg font-medium text-white focus:border-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-300"
          >
            {stationData.destinations.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
          <label htmlFor="language" className="mt-4 block text-sm font-semibold text-slate-300">
            Language
          </label>
          <select
            id="language"
            value={language}
            onChange={(event) => setLanguage(event.target.value as Language)}
            className="mt-2 w-full rounded-xl border border-slate-500 bg-slate-800 px-4 py-3 text-base text-white focus:border-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-300"
          >
            <option value="en">English</option>
            <option value="mr">Marathi</option>
            <option value="hi">Hindi</option>
          </select>
        </section>

        <section className="flex items-center justify-between gap-4 rounded-2xl border border-slate-700 bg-slate-900 p-5">
          <div>
            <p className="text-lg font-semibold">Lift-First Mode</p>
            <p className="mt-1 text-sm text-slate-300">Use lifts instead of stairs or escalators.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-label="Lift-First Mode"
            aria-checked={liftFirst}
            onClick={() => setLiftFirst((value) => !value)}
            className={`relative h-8 w-14 shrink-0 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-300 focus:ring-offset-2 focus:ring-offset-slate-950 ${liftFirst ? 'bg-yellow-300' : 'bg-slate-600'}`}
          >
            <span
              aria-hidden="true"
              className={`absolute top-1 h-6 w-6 rounded-full transition-transform ${liftFirst ? 'translate-x-7 bg-slate-950' : 'translate-x-1 bg-white'}`}
            />
          </button>
        </section>

        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
          <h2 className="text-lg font-semibold">What&apos;s in front of you?</h2>
          <p className="mt-1 text-sm text-slate-300">Tap to drop your pin — works with zero signal.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {quickPickOptions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => pickLocation(item.id)}
                aria-pressed={landmarkId === item.id}
                className={`rounded-xl px-3 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-yellow-300 ${
                  landmarkId === item.id ? 'bg-yellow-300 text-slate-950' : 'bg-slate-800 text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={showRoute}
            disabled={busy}
            className="rounded-2xl bg-yellow-300 px-5 py-4 text-lg font-extrabold text-slate-950 focus:outline-none focus:ring-4 focus:ring-yellow-300/50 disabled:opacity-50"
          >
            {busy ? 'Finding…' : 'Show Way!'}
          </button>
          <button
            type="button"
            onClick={() => setCameraOpen(true)}
            disabled={busy}
            className="rounded-2xl border border-yellow-300 px-5 py-4 text-lg font-extrabold text-yellow-300 focus:outline-none focus:ring-4 focus:ring-yellow-300/30 disabled:opacity-50"
          >
            Snap Signboard
          </button>
        </div>

        <VoiceButton language={language} text={currentText} disabled={busy} onTranscript={(text) => { void runNavigation(undefined, text); }} />

        {route && (
          <>
            <MapViewer
              step={currentMapStep}
              activeStep={activeStep}
              totalSteps={totalSteps}
              level={selectedLevel}
              onLevelChange={setSelectedLevel}
              onNext={nextStep}
            />

            <section aria-live="polite" className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-yellow-300">Route to {labelFor(routeDestination)}</h2>
                <span className="text-xs text-slate-300">
                  {source === 'ai' ? 'AI route' : source === 'saved' ? 'Saved route' : 'Offline route'}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-300">{route.plainLanguageLocation}</p>
              {route.warning && <p className="mt-3 rounded-lg bg-amber-300 px-3 py-2 text-sm font-semibold text-slate-950">{route.warning}</p>}
              {route.feederTip && <p className="mt-2 rounded-lg bg-slate-700 px-3 py-2 text-sm text-white">{route.feederTip}</p>}
              <ol className="mt-4 space-y-3">
                {route.steps.map((step, index) => (
                  <li key={index} className="flex gap-3 text-base leading-snug" aria-current={index === activeStep ? 'step' : undefined}>
                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        index === activeStep ? 'bg-green-400 text-slate-950' : 'bg-yellow-300 text-slate-950'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}
      </div>

      <CameraModal
        open={cameraOpen}
        busy={busy}
        onClose={() => setCameraOpen(false)}
        onCapture={(base64) => { setCameraOpen(false); void runNavigation(base64); }}
      />
    </main>
  );
}

export default App;
