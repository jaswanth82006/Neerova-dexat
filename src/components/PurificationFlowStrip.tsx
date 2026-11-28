import { ArrowRight, CheckCircle2, Lock, RefreshCw, ShieldAlert, Unlock } from 'lucide-react';
import type { PurificationStage, SystemEvaluation, WaterReadings } from '../utils/waterQuality';

interface PurificationFlowStripProps {
  evaluation: SystemEvaluation;
  readings: WaterReadings;
  onSelectStage: (stageId: PurificationStage['id']) => void;
  onSelectValve: () => void;
  onSelectRecirculation: () => void;
}

export function PurificationFlowStrip({
  evaluation,
  readings,
  onSelectStage,
  onSelectValve,
  onSelectRecirculation,
}: PurificationFlowStripProps) {
  const { stages, tapValve, recirculationLoop } = evaluation;

  return (
    <section
      aria-label="Live purification and valve flow status"
      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Live Purification &amp; Valve Status
          </h2>
          <p className="text-sm text-slate-600">
            Tap any stage or valve for hardware diagnostics
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 self-start sm:self-auto">
          <span className="font-semibold text-blue-700">
            Flow: {readings.flowRateLpm.toFixed(1)} L/min
          </span>
        </div>
      </div>

      {/* Horizontal Flow & Valve Layout */}
      <div className="flex flex-col xl:flex-row xl:items-stretch gap-4">
        {/* 4 Purification Stages */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {stages.map((stage, idx) => {
            const isActive = stage.status === 'active';
            const isRecirculating = stage.status === 'recirculating';

            return (
              <div key={stage.id} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectStage(stage.id)}
                  aria-label={`${stage.name}: ${stage.shortRole}. Click for stage details`}
                  className={`text-left flex-1 h-full rounded-xl border p-3.5 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    isActive
                      ? 'bg-emerald-50/60 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300'
                      : isRecirculating
                        ? 'bg-amber-50/70 border-amber-200 hover:bg-amber-50 hover:border-amber-300'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-slate-500">
                      STAGE 0{idx + 1}
                    </span>
                    {isActive && (
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-600 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    {isRecirculating && (
                      <RefreshCw
                        className="w-4 h-4 text-amber-600 animate-spin shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    {!isActive && !isRecirculating && (
                      <ShieldAlert
                        className="w-4 h-4 text-red-600 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-900">{stage.name}</p>
                  <p className="mt-0.5 text-xs text-slate-600 leading-snug">
                    {stage.shortRole}
                  </p>
                </button>

                {idx < stages.length - 1 && (
                  <ArrowRight
                    className={`hidden lg:block w-4 h-4 shrink-0 ${
                      isActive ? 'text-emerald-500' : isRecirculating ? 'text-amber-500' : 'text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Clean Water Tap Valve + Recirculation Loop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-3 xl:w-64 shrink-0">
          <button
            type="button"
            onClick={onSelectValve}
            data-testid="valve-status-indicator"
            aria-label={`Clean Water Tap Valve is ${tapValve}. Click for valve details`}
            className={`text-left rounded-xl border p-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              tapValve === 'OPEN'
                ? 'bg-emerald-50 border-emerald-200 hover:border-emerald-300'
                : 'bg-red-50 border-red-200 hover:border-red-300'
            }`}
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-600">Clean Water Tap Valve</p>
              <p
                className={`text-base font-extrabold tracking-tight font-mono ${
                  tapValve === 'OPEN' ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {tapValve}
              </p>
            </div>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                tapValve === 'OPEN'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-red-600 text-white'
              }`}
              aria-hidden="true"
            >
              {tapValve === 'OPEN' ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
          </button>

          <button
            type="button"
            onClick={onSelectRecirculation}
            data-testid="recirculation-status-indicator"
            aria-label={`Recirculation Loop is ${recirculationLoop}. Click for pump details`}
            className={`text-left rounded-xl border p-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
              recirculationLoop === 'ACTIVE'
                ? 'bg-amber-50 border-amber-300 hover:border-amber-400'
                : 'bg-slate-50 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-600">Recirculation Loop</p>
              <p
                className={`text-base font-extrabold tracking-tight font-mono ${
                  recirculationLoop === 'ACTIVE' ? 'text-amber-800' : 'text-slate-700'
                }`}
              >
                {recirculationLoop}
              </p>
            </div>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                recirculationLoop === 'ACTIVE'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-200 text-slate-600'
              }`}
              aria-hidden="true"
            >
              <RefreshCw
                className={`w-5 h-5 ${recirculationLoop === 'ACTIVE' ? 'animate-spin' : ''}`}
              />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
