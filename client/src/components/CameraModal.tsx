import { useState, type ChangeEvent } from 'react';
import imageCompression from 'browser-image-compression';

interface Props {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onCapture: (base64: string) => void;
}

export default function CameraModal({ open, busy, onClose, onCapture }: Props) {
  const [error, setError] = useState('');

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
      reader.onerror = () => setError('Could not read that photo. Try another one.');
      reader.readAsDataURL(small);
    } catch {
      setError('Could not shrink that photo. Try another one.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-5" role="dialog" aria-modal="true" aria-label="Snap a signboard">
      <div className="w-full max-w-md rounded-2xl border border-slate-600 bg-slate-900 p-6">
        <h2 className="text-xl font-bold text-yellow-300">Snap a signboard</h2>
        <p className="mt-2 text-sm text-slate-300">Take a photo of a station sign, lift panel or QR ticket. We shrink it before sending.</p>
        <label className="mt-5 block cursor-pointer rounded-xl bg-yellow-300 px-5 py-4 text-center text-base font-extrabold text-slate-950 focus-within:ring-4 focus-within:ring-yellow-300/50">
          Choose or take photo
          <input type="file" accept="image/*" capture="environment" onChange={handleFile} className="sr-only" disabled={busy} />
        </label>
        {busy && <p className="mt-3 text-sm text-green-300">Finding your route…</p>}
        {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
        <button type="button" onClick={onClose} className="mt-4 w-full rounded-xl border border-slate-500 px-5 py-3 text-base font-semibold text-white">
          Close
        </button>
      </div>
    </div>
  );
}
