import { AlertCircle, Droplets, RotateCcw, Wrench } from 'lucide-react';
import {
  getFilterStatusTone,
  type ActivityLogEntry,
  type FilterHealthItem,
  type TankStatus,
  type ViewMode,
} from '../utils/waterQuality';

interface MaintenanceAndLogsProps {
  tank: TankStatus;
  filters: FilterHealthItem[];
  logs: ActivityLogEntry[];
  viewMode: ViewMode;
  onTriggerFlush: () => void;
  mobileSection?: 'all' | 'maintenance' | 'logs';
}

export function MaintenanceAndLogs({
  tank,
  filters,
  logs,
  viewMode,
  onTriggerFlush,
  mobileSection = 'all',
}: MaintenanceAndLogsProps) {
  const showMaintenance = mobileSection === 'all' || mobileSection === 'maintenance';
  const showLogs = mobileSection === 'all' || mobileSection === 'logs';

  return (
    <section
      aria-label="Filter health, storage tank, and activity log"
      className={`grid grid-cols-1 ${mobileSection === 'all' ? 'lg:grid-cols-2' : ''} gap-5`}
    >
      {/* Left Card: Cartridge Life & Tank Level */}
      {showMaintenance && (
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Cartridge Life &amp; Tank Level
              </h2>
              <p className="text-sm text-slate-600">
                Storage reserve and filter maintenance status
              </p>
            </div>
            {viewMode === 'detailed' && (
              <button
                type="button"
                onClick={onTriggerFlush}
                className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Run Backwash</span>
              </button>
            )}
          </div>

          {/* Clean Water Storage Tank Level (Ocean Blue) */}
          <div className="rounded-xl bg-blue-50/70 border border-blue-200/80 p-4 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl bg-blue-500 text-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Clean Water Storage Tank
                  </p>
                  <p className="text-xs text-slate-600">
                    Total capacity: {tank.capacityLiters} Liters
                  </p>
                </div>
              </div>
              <div className="sm:text-right">
                <p className="text-base sm:text-lg font-extrabold text-blue-700 font-mono tabular-nums whitespace-nowrap">
                  {tank.percentFull}% Full • {tank.litersAvailable} L
                </p>
              </div>
            </div>

            <div
              className="h-3.5 w-full rounded-full bg-blue-100 overflow-hidden"
              role="progressbar"
              aria-valuenow={tank.percentFull}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Clean water tank is ${tank.percentFull}% full, ${tank.litersAvailable} liters available`}
            >
              <div
                className="h-full rounded-full bg-blue-500 transition-all duration-300"
                style={{ width: `${tank.percentFull}%` }}
              />
            </div>
          </div>

          {/* Filter Cartridge Health Bars */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Filter Cartridge Health</span>
              <span>Yellow alert below 25%</span>
            </div>

            {filters.map((filter) => {
              const tone = getFilterStatusTone(filter.remainingPercent);
              const isWarning = tone === 'warning';

              return (
                <div key={filter.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-slate-800 truncate">
                        {filter.name}
                      </span>
                      {isWarning && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full whitespace-nowrap">
                          <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>Replace soon</span>
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-sm font-bold font-mono tabular-nums shrink-0 ${
                        isWarning ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {filter.remainingPercent}%
                    </span>
                  </div>

                  <div
                    className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden"
                    role="progressbar"
                    aria-valuenow={filter.remainingPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${filter.name} remaining life ${filter.remainingPercent}%`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isWarning ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${filter.remainingPercent}%` }}
                    />
                  </div>

                  {viewMode === 'detailed' && (
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5">
                      <span>{filter.maintenanceNote}</span>
                      <span className="font-mono tabular-nums inline-flex items-center gap-1">
                        <Wrench className="w-3 h-3" aria-hidden="true" />
                        ~{filter.estimatedDaysLeft} days left
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      )}

      {/* Right Card: Recent Alerts & Activity Log */}
      {showLogs && (
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Recent Alerts &amp; Activity Log
          </h2>
          <p className="text-sm text-slate-600">
            Plain-language history of safety checks and automated valve actions
          </p>
        </div>

        <ol className="divide-y divide-slate-100" data-testid="activity-log-list">
          {logs.map((entry) => {
            const dotClass =
              entry.tone === 'safe'
                ? 'bg-emerald-500 ring-emerald-100'
                : entry.tone === 'warning'
                  ? 'bg-amber-500 ring-amber-100'
                  : 'bg-red-500 ring-red-100';

            const labelText =
              entry.tone === 'safe'
                ? 'Safe'
                : entry.tone === 'warning'
                  ? 'Filtering'
                  : 'Alert';

            const labelClass =
              entry.tone === 'safe'
                ? 'text-emerald-700'
                : entry.tone === 'warning'
                  ? 'text-amber-800'
                  : 'text-red-700';

            return (
              <li key={entry.id} className="py-3.5 first:pt-1 last:pb-1 flex items-start gap-3.5">
                <span
                  className={`mt-1.5 w-2.5 h-2.5 rounded-full ring-4 shrink-0 ${dotClass}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className="font-mono tabular-nums font-semibold text-slate-500">
                      {entry.timestamp}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className={`font-bold ${labelClass}`}>{labelText}</span>
                  </div>
                  <p className="text-sm font-medium text-slate-900 leading-snug">
                    {entry.message}
                  </p>
                  {viewMode === 'detailed' && entry.detailMessage && (
                    <p className="text-xs text-slate-500">{entry.detailMessage}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      )}
    </section>
  );
}
