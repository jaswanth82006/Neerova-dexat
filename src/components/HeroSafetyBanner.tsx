import { AlertTriangle, CheckCircle2, Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import type { SafetyState, SystemEvaluation } from '../utils/waterQuality';

interface HeroSafetyBannerProps {
  evaluation: SystemEvaluation;
  activeScenario: SafetyState;
  onSelectScenario: (state: SafetyState) => void;
  lastUpdatedText: string;
}

export function HeroSafetyBanner({
  evaluation,
  activeScenario,
  onSelectScenario,
  lastUpdatedText,
}: HeroSafetyBannerProps) {
  const { safetyState, headline, subtext, statusBadge } = evaluation;

  const bannerTheme =
    safetyState === 'safe'
      ? {
          container: 'bg-emerald-600 text-white shadow-md shadow-emerald-900/10',
          iconWrap: 'bg-white/15 text-white border border-white/25',
          subtext: 'text-emerald-50',
          badge: 'bg-white text-emerald-800',
          timestamp: 'text-emerald-100',
        }
      : safetyState === 'filtering'
        ? {
            container: 'bg-amber-400 text-slate-950 shadow-md shadow-amber-900/10',
            iconWrap: 'bg-slate-950/10 text-slate-950 border border-slate-950/15',
            subtext: 'text-slate-900',
            badge: 'bg-slate-950 text-amber-50',
            timestamp: 'text-slate-800',
          }
        : {
            container: 'bg-red-600 text-white shadow-md shadow-red-900/15',
            iconWrap: 'bg-white/15 text-white border border-white/25',
            subtext: 'text-red-50',
            badge: 'bg-white text-red-700',
            timestamp: 'text-red-100',
          };

  return (
    <section aria-label="Water safety status" className="space-y-3">
      {/* Main Full-Width Hero Banner */}
      <div
        data-testid="hero-safety-banner"
        data-safety-state={safetyState}
        className={`rounded-2xl p-5 sm:p-7 transition-colors duration-200 ${bannerTheme.container}`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 sm:gap-5">
          <div className="flex items-start sm:items-center gap-3.5 sm:gap-5">
            <div
              className={`w-12 h-12 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shrink-0 ${bannerTheme.iconWrap}`}
              aria-hidden="true"
            >
              {safetyState === 'safe' && <CheckCircle2 className="w-7 h-7 sm:w-9 sm:h-9" strokeWidth={2.4} />}
              {safetyState === 'filtering' && (
                <RefreshCw className="w-7 h-7 sm:w-9 sm:h-9 animate-spin" strokeWidth={2.4} />
              )}
              {safetyState === 'unsafe' && (
                <AlertTriangle className="w-7 h-7 sm:w-9 sm:h-9" strokeWidth={2.4} />
              )}
            </div>

            <div className="space-y-1">
              <h2 className="text-xl sm:text-3xl lg:text-4xl font-extrabold tracking-normal text-balance">
                {headline}
              </h2>
              <p className={`text-sm sm:text-lg font-medium ${bannerTheme.subtext}`}>
                {subtext}
              </p>
              <p className={`text-xs sm:text-sm tabular-nums ${bannerTheme.timestamp}`}>
                Last sensor check: {lastUpdatedText}
              </p>
            </div>
          </div>

          <div className="flex items-center shrink-0">
            <div
              className={`inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 rounded-full text-xs sm:text-base font-bold shadow-sm whitespace-nowrap ${bannerTheme.badge}`}
            >
              {safetyState === 'safe' && <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />}
              {safetyState === 'filtering' && <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />}
              {safetyState === 'unsafe' && <Lock className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />}
              <span>{statusBadge}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Demo State-Switcher Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <span className="text-xs sm:text-sm font-medium text-slate-600">
          Test Water Conditions:
        </span>

        <div
          className="grid grid-cols-3 sm:flex items-center gap-2"
          role="group"
          aria-label="Simulate water quality state"
        >
          <button
            type="button"
            onClick={() => onSelectScenario('safe')}
            aria-label="Simulate Safe"
            aria-pressed={activeScenario === 'safe'}
            className={`min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              activeScenario === 'safe'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-800'
            }`}
          >
            <span className="sm:hidden">Safe</span>
            <span className="hidden sm:inline">Simulate Safe</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectScenario('filtering')}
            aria-label="Simulate Filtering"
            aria-pressed={activeScenario === 'filtering'}
            className={`min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
              activeScenario === 'filtering'
                ? 'bg-amber-400 text-slate-950 border-amber-500 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-900'
            }`}
          >
            <span className="sm:hidden">Filtering</span>
            <span className="hidden sm:inline">Simulate Filtering</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectScenario('unsafe')}
            aria-label="Simulate Unsafe"
            aria-pressed={activeScenario === 'unsafe'}
            className={`min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
              activeScenario === 'unsafe'
                ? 'bg-red-600 text-white border-red-600 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-800'
            }`}
          >
            <span className="sm:hidden">Unsafe</span>
            <span className="hidden sm:inline">Simulate Unsafe</span>
          </button>
        </div>
      </div>
    </section>
  );
}
