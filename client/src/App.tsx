import { useState } from 'react';
import stationData from './data/stations.json';

const routes: Record<string, { standard: string[]; liftFirst: string[] }> = stationData.routes;

function App() {
  const [destination, setDestination] = useState(stationData.destinations[0].id);
  const [liftFirst, setLiftFirst] = useState(false);
  const [steps, setSteps] = useState<string[] | null>(null);

  const destinationLabel = stationData.destinations.find((item) => item.id === destination)?.label ?? '';

  const showRoute = () => {
    setSteps(routes[destination][liftFirst ? 'liftFirst' : 'standard']);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-6 px-5 py-10">
        <header>
          <h1 className="text-4xl font-extrabold tracking-tight text-yellow-300">MetroMap</h1>
          <p className="mt-1 text-base text-slate-300">Pune Metro Indoor Wayfinding</p>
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
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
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
            className={`relative h-8 w-14 shrink-0 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-300 focus:ring-offset-2 focus:ring-offset-slate-950 ${
              liftFirst ? 'bg-yellow-300' : 'bg-slate-600'
            }`}
          >
            <span
              aria-hidden="true"
              className={`absolute top-1 h-6 w-6 rounded-full transition-transform ${
                liftFirst ? 'translate-x-7 bg-slate-950' : 'translate-x-1 bg-white'
              }`}
            />
          </button>
        </section>

        <button
          type="button"
          onClick={showRoute}
          className="w-full rounded-2xl bg-yellow-300 px-6 py-4 text-xl font-extrabold text-slate-950 transition-colors hover:bg-yellow-200 focus:outline-none focus:ring-4 focus:ring-yellow-300/50"
        >
          Show Way!
        </button>

        {steps && (
          <section aria-live="polite" className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
            <h2 className="text-xl font-bold text-yellow-300">Route to {destinationLabel}</h2>
            <p className="mt-1 text-sm text-slate-300">{liftFirst ? 'Lift-first route' : 'Standard route'}</p>
            <ol className="mt-4 space-y-3">
              {steps.map((step, index) => (
                <li key={index} className="flex gap-3 text-base leading-snug">
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-yellow-300 text-sm font-bold text-slate-950"
                  >
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </main>
  );
}

export default App;
