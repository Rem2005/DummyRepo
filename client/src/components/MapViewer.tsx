import { useEffect, useRef, useState } from 'react';
import { levelsFor, type MapStep } from '../utils/offline';

interface Props {
  step: MapStep | null;
  activeStep: number;
  totalSteps: number;
  level: string;
  onLevelChange: (level: string) => void;
  onNext: () => void;
}

export default function MapViewer({ step, activeStep, totalSteps, level, onLevelChange, onNext }: Props) {
  const [svg, setSvg] = useState('');
  const mapRef = useRef<HTMLDivElement>(null);
  const station = step?.station ?? 'district-court';
  const url = `/maps/${station}-${level.toLowerCase()}.svg`;

  useEffect(() => {
    let mounted = true;
    fetch(url)
      .then((response) => response.text())
      .then((text) => { if (mounted) setSvg(text); })
      .catch(() => { if (mounted) setSvg(''); });
    return () => { mounted = false; };
  }, [url]);

  useEffect(() => {
    const root = mapRef.current;
    if (!root) return;
    root.querySelectorAll('path[id^="path-"]').forEach((path) => path.classList.remove('active'));
    if (step && /^path-\d+$/.test(step.pathId)) {
      root.querySelector(`#${step.pathId}`)?.classList.add('active');
    }
  }, [svg, step]);

  const showPin = Boolean(step && step.level === level);

  return (
    <section aria-label="Floor map" className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-yellow-300">Floor map — {level}</h2>
        <span className="text-xs text-slate-300">Step {Math.min(activeStep + 1, totalSteps)} of {totalSteps}</span>
      </div>

      <div role="tablist" aria-label="Choose floor" className="mt-3 flex gap-2 overflow-x-auto">
        {levelsFor(station).map((floor) => (
          <button
            key={floor}
            type="button"
            role="tab"
            aria-selected={floor === level}
            onClick={() => onLevelChange(floor)}
            className={`shrink-0 rounded-lg px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-yellow-300 ${
              floor === level ? 'bg-yellow-300 text-slate-950' : 'bg-slate-800 text-slate-200'
            }`}
          >
            {floor}
          </button>
        ))}
      </div>

      <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-600 bg-slate-950">
        <div
          ref={mapRef}
          className="floor-map absolute inset-0 [&>svg]:h-full [&>svg]:w-full"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
        {showPin && step && (
          <div
            className="absolute -translate-x-1/2 -translate-y-full"
            style={{ left: `${step.pin[0] / 4}%`, top: `${step.pin[1] / 3}%` }}
          >
            <div className="flex flex-col items-center">
              <span className="whitespace-nowrap rounded-full bg-green-400 px-2 py-0.5 text-xs font-extrabold text-slate-950 shadow-lg">
                You are here
              </span>
              <span className="h-4 w-4 animate-pulse rounded-full border-2 border-white bg-green-400 shadow-[0_0_12px_#4ade80]" />
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={activeStep >= totalSteps - 1}
        className="mt-3 w-full rounded-xl bg-green-400 px-5 py-3 text-base font-extrabold text-slate-950 focus:outline-none focus:ring-2 focus:ring-green-300 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next Step
      </button>
    </section>
  );
}
