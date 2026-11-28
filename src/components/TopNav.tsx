import { Droplets, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';

interface TopNavProps {
  isMuted: boolean;
  onToggleMute: () => void;
  lastUpdatedText: string;
}

const LOGO_SRC = '/assets/aistudio/WhatsApp_Image_2026-11-28_at_6.48.50_PM_e6b9513b.jpeg';

export function TopNav({
  isMuted,
  onToggleMute,
  lastUpdatedText,
}: TopNavProps) {
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
        {/* Brand & Village Unit Location */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white border border-slate-200/90 p-1 flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
            {logoError ? (
              <div className="w-full h-full rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                <Droplets className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
              </div>
            ) : (
              <img
                src={LOGO_SRC}
                alt="NEEROVA MONITOR logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-full h-full object-contain"
              />
            )}
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-bold tracking-tight text-slate-900 truncate">
              NEEROVA MONITOR
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 truncate">
              Village Unit #01 • Jharkhand
            </p>
          </div>
        </div>

        {/* Right Controls: Live Indicator + Audio Alert Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold whitespace-nowrap shrink-0"
            title={`Sensor telemetry synced (${lastUpdatedText})`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
            <span>Live</span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={!isMuted}
            aria-label={isMuted ? 'Unmute audio safety alerts' : 'Mute audio safety alerts'}
            className={`min-h-[44px] min-w-[44px] sm:min-w-0 inline-flex items-center justify-center gap-2 px-2.5 sm:px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              isMuted
                ? 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Alerts Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Alerts On</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
