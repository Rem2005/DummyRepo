import { useState, type ChangeEvent } from 'react';
import imageCompression from 'browser-image-compression';
import { strings } from '../utils/i18n';
import type { Language } from '../utils/offline';

interface Props {
  language: Language;
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onCapture: (base64: string) => void;
}

export default function CameraModal({ language, open, busy, onClose, onCapture }: Props) {
  const [error, setError] = useState('');
  const s = strings(language);

  if (!open) return null;

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const small = await imageCompression(file, {
        maxSizeMB: 0.15,
        maxWidthOrHeight: 800,
        fileType: 'image/jpeg',
        useWebWorker: true,
      });
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result);
        onCapture(dataUrl.slice(dataUrl.indexOf(',') + 1));
      };
      reader.onerror = () => setError(s.cameraError);
      reader.readAsDataURL(small);
    } catch {
      setError(s.compressError);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-5" role="dialog" aria-modal="true" aria-label={s.snapTitle}>
      <div className="w-full max-w-md rounded-2xl border border-edge bg-card p-6 shadow-lg">
        <h2 className="text-xl font-bold text-brand">{s.snapTitle}</h2>
        <p className="mt-2 text-sm text-slate-600">{s.snapHint}</p>
        <label className="mt-5 block cursor-pointer rounded-xl bg-brand px-5 py-4 text-center text-base font-extrabold text-white focus-within:ring-4 focus-within:ring-brand/30">
          {s.choosePhoto}
          <input type="file" accept="image/*" capture="environment" onChange={handleFile} className="sr-only" disabled={busy} />
        </label>
        {busy && <p className="mt-3 text-sm font-semibold text-route-dark">{s.findingRoute}</p>}
        {error && <p className="mt-3 text-sm font-semibold text-pinkline">{error}</p>}
        <button type="button" onClick={onClose} className="mt-4 w-full rounded-xl border border-edge bg-surface px-5 py-3 text-base font-semibold text-ink">
          {s.close}
        </button>
      </div>
    </div>
  );
}
