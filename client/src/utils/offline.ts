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
  isStart?: boolean;
  pathPoints?: number[][];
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
  category: string;
  level: string;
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
const stations = stationData.stations as Destination[];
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
  const item = [...destinations, ...stations].find((entry) => entry.id === destination);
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

// L2 > L1 > G > B1 > B2, matching the physical floor stack.
const floorRank: Record<string, number> = { L2: 3, L1: 2, G: 1, B1: 0, B2: -1 };

const destinationFloor = (destination: string, startLevel: string) => {
  if (destination === 'vanaz' || destination === 'ramwadi') return 'L2';
  if (destination === 'dc-gates') return floorRank[startLevel] < floorRank.G ? 'B1' : 'G';
  return 'B2';
};

const floorOrder = (destination: string, startLevel: string) => {
  if (destination === 'dc-gates') return startLevel === 'B2' ? ['B1'] : startLevel === 'B1' ? [] : ['L1', 'G'];
  if (destination === 'vanaz' || destination === 'ramwadi') return ['L1', 'L2'];
  return ['B1', 'B2'];
};

// Step 1: one orthogonal polyline from the user's pin to the transition toward the destination.
function startPath(landmark: Landmark, destination: string, liftFirst: boolean): number[][] {
  const pin = landmark.pin;
  const start = landmark.level;
  const floor = destinationFloor(destination, start);
  const direction = floorRank[floor] > floorRank[start] ? 'up' : floorRank[floor] < floorRank[start] ? 'down' : 'same';
  let target: number[];
  let via: [string, number];

  if (direction === 'same') {
    if (destination === 'dc-gates') {
      target = start === 'G' ? [1140, 735] : [860, 555];
      via = start === 'G' ? ['y', 620] : ['x', 980];
    } else if (floor === 'L2') {
      target = destination === 'ramwadi' ? [1000, 80] : [1000, 230];
      via = ['y', target[1]];
    } else {
      target = destination === 'swargate' ? [600, 115] : [600, 290];
      via = target[1] < 200 ? ['x', 850] : ['y', 200];
    }
  } else if (start === 'G') {
    target = liftFirst ? [296, 488] : direction === 'up' ? [820, 340] : [280, 60];
    via = ['y', 400];
  } else if (start === 'L1') {
    target = direction === 'up' ? (liftFirst ? [885, 160] : [1080, 50]) : (liftFirst ? [885, 160] : [700, 40]);
    via = ['y', 120];
  } else if (start === 'L2') {
    target = liftFirst ? (pin[1] < 150 ? [660, 20] : [660, 310]) : (pin[1] < 150 ? [280, 60] : [280, 270]);
    via = ['y', target[1]];
  } else if (start === 'B1') {
    target = direction === 'down' ? (liftFirst ? [950, 250] : [400, 150]) : (liftFirst ? [950, 250] : [940, 60]);
    via = ['y', 220];
  } else {
    target = liftFirst ? [200, 200] : [1050, 200];
    via = ['y', 200];
  }

  if (pin[0] === target[0] && pin[1] === target[1]) return [pin];
  const points = via[0] === 'y'
    ? [pin, [pin[0], via[1]], [target[0], via[1]], target]
    : [pin, [via[1], pin[1]], [via[1], target[1]], target];
  return points.filter((point, index) => index === 0 || point[0] !== points[index - 1][0] || point[1] !== points[index - 1][1]);
}

export function mapStepsFor(landmarkId: string, destination: string, liftFirst: boolean): MapStep[] {
  const landmark = getLandmark(landmarkId);
  const route = getRoute(destination, liftFirst);
  const order = floorOrder(destination, landmark.level);
  const index = order.indexOf(landmark.level);
  const remaining = index < 0 ? order : order.slice(index + 1);

  return [
    {
      station: landmark.station,
      level: landmark.level,
      pathId: landmark.pathId,
      pin: landmark.pin,
      isStart: true,
      pathPoints: startPath(landmark, destination, liftFirst),
    },
    ...remaining.map((level) => {
      const step = route?.steps.find((item) => item.level === level);
      return {
        station: 'district-court',
        level,
        pathId: `path-${route?.routeId ?? 'offline-route'}`,
        pin: step?.pin ?? [0, 0],
      };
    }),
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
    const aiRoute = (await response.json()) as NavigationResponse;
    if (!Array.isArray(aiRoute.steps)) {
      throw new Error('Invalid route response');
    }
    // AI route text is free-form; the map path must still match a known routeId.
    const route = { ...aiRoute, routeId: getRoute(payload.destination, payload.liftFirst)?.routeId ?? aiRoute.routeId };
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
