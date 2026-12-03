import { useEffect, useRef, useState } from 'react';
import { levelsFor, type Language, type MapStep } from '../utils/offline';
import { strings } from '../utils/i18n';

interface Props {
  language: Language;
  step: MapStep | null;
  activeStep: number;
  totalSteps: number;
  level: string;
  onLevelChange: (level: string) => void;
  onNext: () => void;
}

export default function MapViewer({ language, step, activeStep, totalSteps, level, onLevelChange, onNext }: Props) {
  const [svg, setSvg] = useState('');
  const mapRef = useRef<HTMLDivElement>(null);
  const s = strings(language);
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
    <section aria-label={s.floorMap} className="rounded-2xl border border-edge bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-brand">{s.floorMap} — {level}</h2>
        <span className="text-xs font-semibold text-slate-500">
          {s.stepCounter.replace('{n}', String(Math.min(activeStep + 1, totalSteps))).replace('{total}', String(totalSteps))}
        </span>
      </div>

      <div role="tablist" aria-label={s.chooseFloor} className="mt-3 flex gap-2 overflow-x-auto">
        {levelsFor(station).map((floor) => (
          <button
            key={floor}
            type="button"
            role="tab"
            aria-selected={floor === level}
            onClick={() => onLevelChange(floor)}
            className={`shrink-0 rounded-lg px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand ${
              floor === level ? 'bg-brand text-white' : 'bg-surface text-ink'
            }`}
          >
            {floor}
          </button>
        ))}
      </div>

      <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-xl border border-edge bg-surface">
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
              <span className="whitespace-nowrap rounded-full bg-route px-2 py-0.5 text-xs font-extrabold text-white shadow-lg">
                {s.youAreHere}
              </span>
              <span className="h-4 w-4 animate-pulse rounded-full border-2 border-white bg-route shadow-[0_0_12px_#10B981]" />
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={activeStep >= totalSteps - 1}
        className="mt-3 w-full rounded-xl bg-route px-5 py-3 text-base font-extrabold text-white focus:outline-none focus:ring-2 focus:ring-route/50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {s.nextStep}
      </button>
    </section>
  );
}
