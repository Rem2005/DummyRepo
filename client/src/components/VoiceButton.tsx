import { useState } from 'react';
import type { Language } from '../utils/offline';
import { strings } from '../utils/i18n';

interface RecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const speechLanguages: Record<Language, string> = { en: 'en-IN', mr: 'mr-IN', hi: 'hi-IN' };

interface Props {
  language: Language;
  text: string;
  disabled: boolean;
  onTranscript: (text: string) => void;
}

export default function VoiceButton({ language, text, disabled, onTranscript }: Props) {
  const [listening, setListening] = useState(false);
  const s = strings(language);
  const browser = window as SpeechWindow;
  const RecognitionClass = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;

  const listen = () => {
    if (!RecognitionClass) return;
    const recognition = new RecognitionClass();
    recognition.lang = speechLanguages[language];
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) onTranscript(transcript);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
    setListening(true);
  };

  const speak = () => {
    if (!('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = speechLanguages[language];
    const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase() === utterance.lang.toLowerCase())
      ?? window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith(language));
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        onClick={listen}
        disabled={!RecognitionClass || disabled}
        title={RecognitionClass ? undefined : s.voiceUnsupported}
        className="rounded-xl border border-edge bg-card px-4 py-3 text-sm font-bold text-ink focus:outline-none focus:ring-2 focus:ring-brand disabled:opacity-40"
      >
        {listening ? s.listening : s.speak}
      </button>
      <button
        type="button"
        onClick={speak}
        disabled={!text}
        className="rounded-xl border border-edge bg-card px-4 py-3 text-sm font-bold text-ink focus:outline-none focus:ring-2 focus:ring-brand disabled:opacity-40"
      >
        {s.readAloud}
      </button>
    </div>
  );
}
