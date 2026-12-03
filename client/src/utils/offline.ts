import stationData from '../data/stations.json';
import stationsUrl from '../data/stations.json?url';
import { strings, type Language } from './i18n';

export type { Language } from './i18n';

export interface NavigationResponse {
  detectedStation: string;
  detectedLevel: string;
  plainLanguageLocation: string;
  routeId: string;
  steps: string[];
  warning: string | null;
  feederTip: string | null;
}

export interface MapStep {
  station: string;
  level: string;
  pathId: string;
  pin: number[];
}

type Mode = 'standard' | 'liftFirst';
type Localized = { textMr?: string; textHi?: string };
interface RouteStep extends MapStep {
  text: string;
  textMr?: string;
  textHi?: string;
}
interface Route {
  routeId: string;
  warning: string | null;
  warningMr?: string;
  warningHi?: string;
  feederTip: string | null;
  feederTipMr?: string;
  feederTipHi?: string;
  steps: RouteStep[];
}
interface Landmark extends MapStep {
  id: string;
  label: string;
  labelMr?: string;
  labelHi?: string;
  line: string;
  plainLanguageLocation: string;
  plainLanguageLocationMr?: string;
  plainLanguageLocationHi?: string;
}
interface Destination {
  id: string;
  label: string;
  labelMr?: string;
  labelHi?: string;
}

const routes = stationData.routes as Record<string, Record<Mode, Route>>;
const landmarks = stationData.landmarks as Landmark[];
const destinations = stationData.destinations as Destination[];
const STORAGE_KEY = 'metromap_active_route';

// Referencing the URL keeps stations.json as a separate precached asset for offline use.
export const stationsAssetUrl = stationsUrl;
export const quickPickOptions = landmarks.map(({ id }) => ({ id }));

const getLandmark = (id: string) => landmarks.find((item) => item.id === id) ?? landmarks[0];
const getRoute = (destination: string, liftFirst: boolean) => routes[destination]?.[liftFirst ? 'liftFirst' : 'standard'] ?? null;
const pickLocalized = (value: string, localized: Localized, language: Language): string => {
  if (language === 'mr') return localized.textMr ?? value;
  if (language === 'hi') return localized.textHi ?? value;
  return value;
};

export function saveRoute(route: NavigationResponse): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(route));
  } catch {
    // Private browsing can disable storage; the route still works in memory.
  }
}

export function loadSavedRoute(): NavigationResponse | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value ? (JSON.parse(value) as NavigationResponse) : null;
  } catch {
    return null;
  }
}

export function labelFor(destination: string, language: Language = 'en'): string {
  const item = destinations.find((entry) => entry.id === destination);
  if (!item) return destination;
  if (language === 'mr') return item.labelMr ?? item.label;
  if (language === 'hi') return item.labelHi ?? item.label;
  return item.label;
}

export function landmarkLabel(id: string, language: Language = 'en'): string {
  const item = getLandmark(id);
  if (language === 'mr') return item.labelMr ?? item.label;
  if (language === 'hi') return item.labelHi ?? item.label;
  return item.label;
}

export function landmarkLine(id: string): string {
  return getLandmark(id).line;
}

export function levelsFor(station: string): string[] {
  return (stationData.floors as Record<string, string[]>)[station] ?? ['G'];
}

export function localNavigate(landmarkId: string, destination: string, liftFirst: boolean, language: Language = 'en'): NavigationResponse {
  const landmark = getLandmark(landmarkId);
  const route = getRoute(destination, liftFirst);
  const location = language === 'mr'
    ? landmark.plainLanguageLocationMr ?? landmark.plainLanguageLocation
    : language === 'hi'
      ? landmark.plainLanguageLocationHi ?? landmark.plainLanguageLocation
      : landmark.plainLanguageLocation;
  const warning = route?.warning
    ? language === 'mr' ? (route.warningMr ?? route.warning) : language === 'hi' ? (route.warningHi ?? route.warning) : route.warning
    : null;
  const feederTip = route?.feederTip
    ? language === 'mr' ? (route.feederTipMr ?? route.feederTip) : language === 'hi' ? (route.feederTipHi ?? route.feederTip) : route.feederTip
    : null;

  return {
    detectedStation: landmark.station,
    detectedLevel: landmark.level,
    plainLanguageLocation: strings(language).youAreHerePrefix.replace('{place}', location),
    routeId: route?.routeId ?? 'offline-route',
    steps: [
      strings(language).youAreHerePrefix.replace('{place}', location),
      ...(route?.steps.map((step) => pickLocalized(step.text, step, language)) ?? []),
    ],
    warning,
    feederTip,
  };
}

export function mapStepsFor(landmarkId: string, destination: string, liftFirst: boolean): MapStep[] {
  const landmark = getLandmark(landmarkId);
  const route = getRoute(destination, liftFirst);
  return [
    { station: landmark.station, level: landmark.level, pathId: landmark.pathId, pin: landmark.pin },
    ...(route?.steps.map(({ station, level, pathId, pin }) => ({ station, level, pathId, pin })) ?? []),
  ];
}

export interface NavigatePayload {
  imageBase64?: string;
  query?: string;
  destination: string;
  liftFirst: boolean;
  language: Language;
}

export interface RouteResult {
  route: NavigationResponse;
  source: 'ai' | 'offline';
}

export async function requestRoute(payload: NavigatePayload, landmarkId: string): Promise<RouteResult> {
  const fallback = (): RouteResult => ({
    route: localNavigate(landmarkId, payload.destination, payload.liftFirst, payload.language),
    source: 'offline',
  });

  if (!navigator.onLine) {
    const result = fallback();
    saveRoute(result.route);
    return result;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch('/api/navigate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Navigation failed: ${response.status}`);
    }
    const route = (await response.json()) as NavigationResponse;
    if (!Array.isArray(route.steps)) {
      throw new Error('Invalid route response');
    }
    saveRoute(route);
    return { route, source: 'ai' };
  } catch {
    const result = fallback();
    saveRoute(result.route);
    return result;
  } finally {
    clearTimeout(timer);
  }
}
