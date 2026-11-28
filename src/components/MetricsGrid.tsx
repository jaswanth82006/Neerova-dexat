import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Droplet,
  Eye,
  FlaskConical,
  Layers,
  Thermometer,
} from 'lucide-react';
import type { EvaluatedMetric, SparklineHistory, ViewMode } from '../utils/waterQuality';

interface MetricsGridProps {
  metrics: EvaluatedMetric[];
  sparklines: SparklineHistory;
  viewMode: ViewMode;
}

function getMetricIcon(id: EvaluatedMetric['id']) {
  switch (id) {
    case 'ph':
      return FlaskConical;
    case 'turbidity':
      return Eye;
    case 'tds':
      return Layers;
    case 'temperature':
      return Thermometer;
  }
}

function MiniSparkline({ values, strokeColor }: { values: number[]; strokeColor: string }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(0.01, max - min);
  const w = 72;
  const h = 24;
  const pad = 2;

  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (w - pad * 2);
    const y = pad + (1 - (v - min) / span) * (h - pad * 2);
    return { x, y };
  });

  const d = pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const last = pts[pts.length - 1];

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-16 sm:w-20 h-6 shrink-0"
      aria-hidden="true"
    >
      <path
        d={d}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
      />
      <circle cx={last.x} cy={last.y} r="2.5" fill={strokeColor} />
    </svg>
  );
}

export function MetricsGrid({ metrics, sparklines, viewMode }: MetricsGridProps) {
  return (
    <section aria-label="Core water quality metrics">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {metrics.map((metric) => {
          const Icon = getMetricIcon(metric.id);
          const isTemp = metric.id === 'temperature';

          const topBorderClass =
            metric.status === 'High'
              ? 'border-t-red-500'
              : metric.status === 'Warning'
                ? 'border-t-amber-500'
                : isTemp
                  ? 'border-t-blue-500'
                  : 'border-t-emerald-500';

          const iconColorClass =
            metric.status === 'High'
              ? 'bg-red-50 text-red-600'
              : metric.status === 'Warning'
                ? 'bg-amber-50 text-amber-700'
                : isTemp
                  ? 'bg-blue-50 text-blue-600'
                  : 'bg-emerald-50 text-emerald-700';

          const badgeClass =
            metric.status === 'High'
              ? 'bg-red-50 text-red-700 border-red-200'
              : metric.status === 'Warning'
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : isTemp
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200';

          const barFillClass =
            metric.status === 'High'
              ? 'bg-red-500'
              : metric.status === 'Warning'
                ? 'bg-amber-500'
                : isTemp
                  ? 'bg-blue-500'
                  : 'bg-emerald-500';

          const sparkColor =
            metric.status === 'High'
              ? '#EF4444'
              : metric.status === 'Warning'
                ? '#D97706'
                : isTemp
                  ? '#3B82F6'
                  : '#10B981';

          const safeZoneColor = isTemp ? 'bg-blue-100' : 'bg-emerald-100';

          return (
            <article
              key={metric.id}
              data-testid={`metric-card-${metric.id}`}
              className={`bg-white rounded-2xl border border-slate-200/80 border-t-4 ${topBorderClass} shadow-sm p-3.5 sm:p-5 flex flex-col justify-between gap-3 transition-colors duration-200`}
            >
              {/* Top Row: Icon + Status Badge */}
              <div className="flex items-start justify-between gap-1.5">
                <div
                  className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${iconColorClass}`}
                  aria-hidden="true"
                >
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2} />
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-semibold border whitespace-nowrap ${badgeClass}`}
                >
                  {metric.status === 'Normal' && (
                    <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  {metric.status === 'Warning' && (
                    <AlertCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  {metric.status === 'High' && (
                    <AlertTriangle className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{metric.status}</span>
                </span>
              </div>

              {/* Metric Title, Big Reading & Live Sparkline */}
              <div>
                <h3 className="text-xs sm:text-sm font-medium text-slate-600 leading-snug truncate">
                  {metric.label}
                </h3>
                <div className="mt-1 flex items-end justify-between gap-1.5">
                  <div className="flex items-baseline gap-1 flex-wrap">
                    <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-mono tabular-nums">
                      {metric.valueText}
                    </span>
                    <span className="text-xs sm:text-base font-semibold text-slate-500">
                      {metric.unit}
                    </span>
                  </div>
                  <MiniSparkline values={sparklines[metric.id]} strokeColor={sparkColor} />
                </div>
                <p
                  className={`mt-1 text-xs sm:text-sm font-semibold ${
                    metric.status === 'High'
                      ? 'text-red-700'
                      : metric.status === 'Warning'
                        ? 'text-amber-800'
                        : isTemp
                          ? 'text-blue-700'
                          : 'text-emerald-700'
                  }`}
                >
                  {metric.plainLabel}
                </p>
              </div>

              {/* Safe Range Visual Progress Bar */}
              <div className="space-y-1.5 mt-auto">
                <div
                  className="relative h-2 sm:h-2.5 w-full rounded-full bg-slate-100 overflow-hidden"
                  role="img"
                  aria-label={`${metric.label} is ${metric.valueText} ${metric.unit}, safe range ${metric.safeRangeLabel}`}
                >
                  {/* Safe Zone Highlight */}
                  <div
                    className={`absolute top-0 bottom-0 ${safeZoneColor}`}
                    style={{
                      left: `${metric.safeBandStartPercent}%`,
                      width: `${metric.safeBandEndPercent - metric.safeBandStartPercent}%`,
                    }}
                  />
                  {/* Current Value Marker */}
                  <div
                    className={`absolute top-0 bottom-0 left-0 rounded-full transition-all duration-300 ${barFillClass}`}
                    style={{ width: `${metric.progressPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] sm:text-xs text-slate-500">
                  <span>{isTemp ? 'Normal' : 'Safe'}: {metric.safeRangeLabel}</span>
                </div>
              </div>

              {/* Detailed View Technical Breakdown */}
              {viewMode === 'detailed' && (
                <div className="pt-3 border-t border-slate-100 space-y-1 text-xs text-slate-600 min-h-[68px]">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <Droplet className="w-3.5 h-3.5 text-blue-500 shrink-0" aria-hidden="true" />
                    <span className="truncate">{metric.sensorName}</span>
                  </div>
                  <p className="text-slate-500 leading-relaxed">{metric.technicalDetail}</p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
