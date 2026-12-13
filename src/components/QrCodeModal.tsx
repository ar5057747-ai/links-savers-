import { useRef, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import { useSiteData } from '../context/SiteDataContext';
import { BrandLogo } from './BrandLogo';

interface QrCodeModalProps {
  open: boolean;
  onClose: () => void;
}

export function QrCodeModal({ open, onClose }: QrCodeModalProps) {
  const { activeConfig } = useSiteData();
  const [copied, setCopied] = useState(false);
  const canvasWrapperRef = useRef<HTMLDivElement>(null);

  if (!open) return null;

  const profileUrl = window.location.origin;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadPng = () => {
    const sourceCanvas = canvasWrapperRef.current?.querySelector('canvas');
    if (!sourceCanvas) return;

    const exportCanvas = document.createElement('canvas');
    const pad = 44;
    const footerHeight = 60;
    exportCanvas.width = sourceCanvas.width + pad * 2;
    exportCanvas.height = sourceCanvas.height + pad * 2 + footerHeight;

    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#07122E';
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(pad - 14, pad - 14, sourceCanvas.width + 28, sourceCanvas.height + 28, 18);
    ctx.fill();

    ctx.drawImage(sourceCanvas, pad, pad);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '600 18px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(activeConfig.siteName, exportCanvas.width / 2, sourceCanvas.height + pad + 34);

    ctx.fillStyle = '#38BDF8';
    ctx.font = '500 13px JetBrains Mono, monospace';
    ctx.fillText(`@${activeConfig.username}`, exportCanvas.width / 2, sourceCanvas.height + pad + 56);

    const link = document.createElement('a');
    link.download = `${activeConfig.username}-sengralinks-qr.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={onClose}
    >
      <div
        className="glass-card max-w-sm w-full rounded-2xl p-6 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close QR code modal"
          className="absolute top-4 right-4 p-2 rounded-xl hover:bg-white/10 transition-colors"
          style={{ color: 'var(--text-muted)' }}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <BrandLogo
            logoUrl={activeConfig.logoUrl}
            siteName={activeConfig.siteName}
            size="sm"
          />
          <h2 id="qr-modal-title" className="font-display text-lg font-semibold mt-3">
            Scan Profile QR Code
          </h2>
          <p className="text-xs mt-1 font-mono-tabular" style={{ color: 'var(--accent-bright)' }}>
            @{activeConfig.username}
          </p>

          <div className="mt-5 p-4 bg-white rounded-2xl shadow-inner border border-slate-200">
            <QRCodeSVG
              value={profileUrl}
              size={200}
              bgColor="#FFFFFF"
              fgColor="#07122E"
              level="H"
            />
          </div>

          {/* Hidden high-res canvas for clean PNG download */}
          <div ref={canvasWrapperRef} className="hidden" aria-hidden="true">
            <QRCodeCanvas
              value={profileUrl}
              size={480}
              bgColor="#FFFFFF"
              fgColor="#07122E"
              level="H"
            />
          </div>

          <p
            className="mt-4 text-xs break-all px-3 py-2 rounded-xl border w-full"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            {profileUrl}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              {copied ? <Check className="w-4 h-4 text-sky-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Save PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
