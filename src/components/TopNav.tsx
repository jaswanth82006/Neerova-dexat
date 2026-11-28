import { Droplets, Volume2, VolumeX } from 'lucide-react';
import type { ViewMode } from '../utils/waterQuality';

interface TopNavProps {
  isMuted: boolean;
  onToggleMute: () => void;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  lastUpdatedText: string;
}

export function TopNav({
  isMuted,
  onToggleMute,
  viewMode,
  onChangeViewMode,
  lastUpdatedText,
}: TopNavProps) {
  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
        {/* Brand & Village Unit Location */}
        <div className="flex items-center justify-between gap-2.5">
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

          {/* Mobile Compact Controls */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              <span>Live</span>
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={!isMuted}
              aria-label={isMuted ? 'Unmute audio safety alerts' : 'Mute audio safety alerts'}
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                isMuted
                  ? 'bg-slate-50 text-slate-600 border-slate-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center justify-between md:justify-end gap-2.5 sm:gap-3">
          {/* Desktop Live Connection Indicator */}
          <div
            className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold whitespace-nowrap shrink-0"
            title={`Sensor telemetry synced (${lastUpdatedText})`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
            <span>Live</span>
          </div>

          {/* Desktop Audio Alert Mute / Unmute Toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={!isMuted}
            aria-label={isMuted ? 'Unmute audio safety alerts' : 'Mute audio safety alerts'}
            className={`hidden md:inline-flex min-h-[44px] items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              isMuted
                ? 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Alerts Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Alerts On</span>
              </>
            )}
          </button>

          {/* Simple View / Detailed View Switcher */}
          <div
            role="group"
            aria-label="Dashboard detail mode"
            className="w-full md:w-auto grid grid-cols-2 md:inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 shrink-0"
          >
            <button
              type="button"
              onClick={() => onChangeViewMode('simple')}
              aria-pressed={viewMode === 'simple'}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                viewMode === 'simple'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Simple View
            </button>
            <button
              type="button"
              onClick={() => onChangeTabOrDetail(onChangeViewMode, 'detailed')}
              aria-pressed={viewMode === 'detailed'}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                viewMode === 'detailed'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Detailed View
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

function onChangeTabOrDetail(cb: (mode: ViewMode) => void, mode: ViewMode) {
  cb(mode);
}
