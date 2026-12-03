import { GoogleGenAI } from '@google/genai';
import type { Request, Response } from 'express';
import type NodeCache from 'node-cache';

export interface NavigationResponse {
  detectedStation: string;
  detectedLevel: string;
  plainLanguageLocation: string;
  routeId: string;
  steps: string[];
  warning: string | null;
  feederTip: string | null;
}

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;
const TIMEOUT_MS = 5000;
const languageNames: Record<string, string> = { en: 'English', mr: 'Marathi', hi: 'Hindi' };

const SYSTEM_PROMPT = `You are MetroMap, the indoor wayfinding copilot for Pune Metro.
You help first-time riders, tourists and senior citizens inside the 3-line network, especially the multi-level District Court interchange and Swargate station.

Identify the user's station (district-court or swargate) and floor (L2, L1, G, B1 or B2) from a photo of any signboard, lift panel (M3, C or P) or QR ticket. If you cannot tell from the image, use the user's text query and say so gently in plainLanguageLocation.

Return ONLY a JSON object with exactly these keys:
{"detectedStation": string, "detectedLevel": string, "plainLanguageLocation": string, "routeId": string, "steps": string[], "warning": string | null, "feederTip": string | null}

Rules:
- Never use jargon such as "mezzanine" or "concourse". Say "one floor above the street", "take the lift", "follow the blue signs".
- Translate all Marathi, Hindi and station jargon into simple, short, reassuring instructions in the user's selected language.
- Each step must be one clear action a person can follow. Use lifts instead of escalators when liftFirst is true.
- At District Court, Pink Line transfers require a separate ticket: if the route involves that transfer, set warning to a reminder to scan the second QR code at the Pink Line gate.
- Some Pink Line stations open in phases: when relevant, set feederTip to a reminder that a station may not be open yet and a feeder bus runs from the entrance. Otherwise set warning and feederTip to null.
- Keep steps and location text under 20 words each.`;

function parseResponse(raw: string): NavigationResponse {
  const cleaned = raw.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const data = JSON.parse(cleaned) as Partial<NavigationResponse>;
  const steps = Array.isArray(data.steps) ? data.steps.filter((step): step is string => typeof step === 'string') : [];
  const level = typeof data.detectedLevel === 'string' && ['L2', 'L1', 'G', 'B1', 'B2'].includes(data.detectedLevel)
    ? data.detectedLevel
    : 'G';

  return {
    detectedStation: data.detectedStation === 'swargate' ? 'swargate' : 'district-court',
    detectedLevel: level,
    plainLanguageLocation: typeof data.plainLanguageLocation === 'string' ? data.plainLanguageLocation : 'You are inside the station.',
    routeId: typeof data.routeId === 'string' ? data.routeId : 'unknown',
    steps,
    warning: typeof data.warning === 'string' ? data.warning : null,
    feederTip: typeof data.feederTip === 'string' ? data.feederTip : null,
  };
}

export async function navigate(req: Request, res: Response, cache: NodeCache) {
  const body = req.body ?? {};
  const { imageBase64, query } = body;
  const destination = typeof body.destination === 'string' ? body.destination.trim() : '';
  if (!destination) {
    return res.status(400).json({ error: 'destination is required' });
  }

  const language = languageNames[body.language] ? (body.language as string) : 'en';
  const liftFirst = body.liftFirst === true;
  const text = typeof query === 'string' ? query.trim() : '';
  const image = typeof imageBase64 === 'string' && imageBase64.length > 0 ? imageBase64 : null;
  const cacheKey = `${language}:${destination}:${liftFirst}:${text.toLowerCase()}`;

  if (!ai) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured' });
  }

  if (!image) {
    const cached = cache.get<NavigationResponse>(cacheKey);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{
        role: 'user',
        parts: [
          { text: `Destination: ${destination}. Lift-first: ${liftFirst}. User says: ${text || 'Where am I and where do I go next?'}` },
          ...(image ? [{ inlineData: { mimeType: 'image/jpeg', data: image } }] : []),
        ],
      }],
      config: {
        systemInstruction: `${SYSTEM_PROMPT}\nWrite everything in ${languageNames[language]}.`,
        responseMimeType: 'application/json',
        temperature: 0.2,
        abortSignal: controller.signal,
      },
    });

    const route = parseResponse(response.text ?? '');
    if (!image) {
      cache.set(cacheKey, route);
    }
    return res.json(route);
  } catch (error) {
    if (controller.signal.aborted) {
      return res.status(503).json({ error: 'Navigation timed out' });
    }
    console.error('Gemini navigation failed:', error);
    return res.status(502).json({ error: 'Navigation unavailable' });
  } finally {
    clearTimeout(timer);
  }
}
