import stationData from '../data/stations.json';
import stationsUrl from '../data/stations.json?url';

export type Language = 'en' | 'mr' | 'hi';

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
interface RouteStep extends MapStep {
  text: string;
}
interface Route {
  routeId: string;
  warning: string | null;
  feederTip: string | null;
  steps: RouteStep[];
}
interface Landmark extends MapStep {
  id: string;
  label: string;
  plainLanguageLocation: string;
}

const routes = stationData.routes as Record<string, Record<Mode, Route>>;
const landmarks = stationData.landmarks as Landmark[];
const STORAGE_KEY = 'metromap_active_route';

// Referencing the URL keeps stations.json as a separate precached asset for offline use.
export const stationsAssetUrl = stationsUrl;
export const quickPickOptions = landmarks.map(({ id, label }) => ({ id, label }));

const getLandmark = (id: string) => landmarks.find((item) => item.id === id) ?? landmarks[0];
const getRoute = (destination: string, liftFirst: boolean) => routes[destination]?.[liftFirst ? 'liftFirst' : 'standard'] ?? null;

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

export function labelFor(destination: string): string {
  return stationData.destinations.find((item) => item.id === destination)?.label ?? destination;
}

export function levelsFor(station: string): string[] {
  return (stationData.floors as Record<string, string[]>)[station] ?? ['G'];
}

export function localNavigate(landmarkId: string, destination: string, liftFirst: boolean): NavigationResponse {
  const landmark = getLandmark(landmarkId);
  const route = getRoute(destination, liftFirst);
  return {
    detectedStation: landmark.station,
    detectedLevel: landmark.level,
    plainLanguageLocation: landmark.plainLanguageLocation,
    routeId: route?.routeId ?? 'offline-route',
    steps: [`You are here: ${landmark.plainLanguageLocation}`, ...(route?.steps.map((step) => step.text) ?? [])],
    warning: route?.warning ?? null,
    feederTip: route?.feederTip ?? null,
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
  const fallback = (): RouteResult => ({ route: localNavigate(landmarkId, payload.destination, payload.liftFirst), source: 'offline' });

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
