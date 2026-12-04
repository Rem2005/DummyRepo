import { useEffect, useRef, useState } from 'react';
import { levelsFor, type Language, type MapStep } from '../utils/offline';
import { strings } from '../utils/i18n';

interface Props {
  language: Language;
  station: string;
  routeId: string;
  step: MapStep | null;
  activeStep: number;
  totalSteps: number;
  level: string;
  onLevelChange: (level: string) => void;
  onNext: () => void;
}

export default function MapViewer({
  language, station, routeId, step, activeStep, totalSteps, level, onLevelChange, onNext,
}: Props) {
  const [svg, setSvg] = useState('');
  const [viewBox, setViewBox] = useState({ width: 4, height: 3 });
  const [zoom, setZoom] = useState(1);
  const mapRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const s = strings(language);
  const url = `/maps/${station}-${level.toLowerCase()}.svg`;

  useEffect(() => {
    let mounted = true;
    setSvg('');
    fetch(url)
      .then((response) => response.text())
      .then((text) => {
        if (!mounted) return;
        const match = text.match(/viewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*"/);
        if (match) setViewBox({ width: Number(match[1]), height: Number(match[2]) });
        setSvg(text);
      })
      .catch(() => { if (mounted) setSvg(''); });
    return () => { mounted = false; };
  }, [url]);

  // Step 1 is drawn from the user's pin; later floors use the preset route path.
  useEffect(() => {
    const root = mapRef.current;
    if (!root) return;
    root.querySelector('#path-start')?.remove();
    root.querySelectorAll('path[id^="path-"]').forEach((path) => path.classList.remove('active'));

    if (step?.isStart) {
      if (step.pathPoints && step.pathPoints.length > 1) {
        const svgRoot = root.querySelector('svg');
        if (!svgRoot) return;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('id', 'path-start');
        path.setAttribute('class', 'active');
        path.setAttribute('d', step.pathPoints.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' '));
        const anchor = svgRoot.querySelector('defs')?.nextSibling ?? svgRoot.firstChild;
        if (anchor) svgRoot.insertBefore(path, anchor);
        else svgRoot.appendChild(path);
      }
      return;
    }
    root.querySelector(`#${step?.pathId ?? `path-${routeId}`}`)?.classList.add('active');
  }, [svg, routeId, step]);

  const showPin = Boolean(step && step.level === level);
  const aspect = `${viewBox.width} / ${viewBox.height}`;

  // Keep the pin in view when the map is zoomed.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || zoom === 1 || !showPin || !step) return;
    scroller.scrollLeft = (step.pin[0] / viewBox.width) * scroller.scrollWidth - scroller.clientWidth / 2;
    scroller.scrollTop = (step.pin[1] / viewBox.height) * scroller.scrollHeight - scroller.clientHeight / 2;
  }, [zoom, showPin, step, viewBox]);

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

      <div className="mt-2 flex items-center gap-2">
        <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.5))} disabled={zoom <= 1}
          aria-label="Zoom out" className="rounded-lg border border-edge bg-surface px-3 py-1 text-sm font-bold text-ink disabled:opacity-40">−</button>
        <span className="min-w-12 text-center text-xs font-bold text-slate-500">{Math.round(zoom * 100)}%</span>
        <button type="button" onClick={() => setZoom((z) => Math.min(3, z + 0.5))} disabled={zoom >= 3}
          aria-label="Zoom in" className="rounded-lg border border-edge bg-surface px-3 py-1 text-sm font-bold text-ink disabled:opacity-40">+</button>
        <button type="button" onClick={() => setZoom(1)} disabled={zoom === 1}
          className="rounded-lg border border-edge bg-surface px-3 py-1 text-xs font-bold text-ink disabled:opacity-40">Reset</button>
      </div>

      <div ref={scrollerRef} className="relative mt-3 w-full overflow-auto rounded-xl border border-edge bg-surface" style={{ aspectRatio: aspect }}>
        <div className="relative" style={{ width: `${zoom * 100}%`, aspectRatio: aspect }}>
          <div
            ref={mapRef}
            className="floor-map absolute inset-0 [&>svg]:h-full [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
          {showPin && step && (
            <div
              className="absolute -translate-x-1/2 -translate-y-full"
              style={{ left: `${(step.pin[0] / viewBox.width) * 100}%`, top: `${(step.pin[1] / viewBox.height) * 100}%` }}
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
      </div>

      <details className="mt-3 rounded-xl border border-edge bg-surface p-3">
        <summary className="cursor-pointer text-sm font-bold text-brand focus:outline-none focus:ring-2 focus:ring-brand">
          {s.legendLabel}
        </summary>
        <img src="/index-legend.svg" alt={s.legendLabel} className="mt-3 w-full rounded-lg border border-edge bg-white" />
      </details>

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
