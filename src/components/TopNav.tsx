import { Droplets, Volume2, VolumeX } from 'lucide-react';

interface TopNavProps {
  isMuted: boolean;
  onToggleMute: () => void;
  lastUpdatedText: string;
}

export function TopNav({
  isMuted,
  onToggleMute,
  lastUpdatedText,
}: TopNavProps) {
  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
        {/* Brand & Village Unit Location */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm"
            aria-hidden="true"
          >
            <Droplets className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.2} />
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
