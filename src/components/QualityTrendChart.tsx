import { useState } from 'react';
import {
  getTrendSeries,
  type TrendMetric,
  type TrendRange,
} from '../utils/waterQuality';

interface ChartPoint {
  x: number;
  y: number;
  label: string;
  value: number;
}

function buildSmoothSvgPath(points: ChartPoint[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    path += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return path;
}

export function QualityTrendChart() {
  const [metric, setMetric] = useState<TrendMetric>('ph');
  const [range, setRange] = useState<TrendRange>('today');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const series = getTrendSeries(metric, range);

  // SVG coordinate system (taller aspect for crisp mobile legibility)
  const width = 680;
  const height = 250;
  const padLeft = 44;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 16;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const valueToY = (val: number) => {
    const ratio = (val - series.scaleMin) / (series.scaleMax - series.scaleMin);
    return padTop + plotH - ratio * plotH;
  };

  const chartPoints: ChartPoint[] = series.points.map((pt, idx) => {
    const x =
      series.points.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (series.points.length - 1)) * plotW;
    return {
      x,
      y: valueToY(pt.value),
      label: pt.label,
      value: pt.value,
    };
  });

  const safeTopY = valueToY(series.safeMax);
  const safeBottomY = valueToY(series.safeMin);
  const safeBandHeight = Math.max(4, safeBottomY - safeTopY);

  const linePath = buildSmoothSvgPath(chartPoints);
  const areaPath =
    chartPoints.length > 0
      ? `${linePath} L ${chartPoints[chartPoints.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${chartPoints[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const activePoint =
    hoveredIdx !== null && chartPoints[hoveredIdx]
      ? chartPoints[hoveredIdx]
      : chartPoints[chartPoints.length - 1];

  const isActiveInSafeZone =
    activePoint.value >= series.safeMin && activePoint.value <= series.safeMax;

  const yTicks = [
    series.scaleMin,
    Number(((series.scaleMin + series.scaleMax) / 2).toFixed(1)),
    series.scaleMax,
  ];

  const lineColor = metric === 'tds' ? '#059669' : metric === 'turbidity' ? '#0284C7' : '#059669';

  return (
    <section
      aria-label="Historical water quality trend chart"
      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-5"
    >
      {/* Header + Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900">{series.title}</h2>
          <p className="text-sm text-slate-600">
            Green shaded band shows the <span className="font-semibold text-emerald-700">{series.safeZoneLabel}</span>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Metric Selector Pills */}
          <div
            role="group"
            aria-label="Select water metric to plot"
            className="inline-flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200"
          >
            {(
              [
                { id: 'ph', label: 'pH' },
                { id: 'turbidity', label: 'Turbidity' },
                { id: 'tds', label: 'TDS' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMetric(item.id);
                  setHoveredIdx(null);
                }}
                aria-pressed={metric === item.id}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  metric === item.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Time Range Tabs */}
          <div
            role="group"
            aria-label="Select chart time range"
            className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200"
          >
            {(
              [
                { id: 'today', label: 'Today' },
                { id: '7d', label: '7 Days' },
                { id: '30d', label: '30 Days' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setRange(tab.id);
                  setHoveredIdx(null);
                }}
                aria-pressed={range === tab.id}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  range === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Point Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-slate-600">Reading at</span>
          <span className="font-mono font-semibold text-slate-900">{activePoint.label}:</span>
          <span className="font-mono font-bold text-slate-900 tabular-nums">
            {metric === 'tds' ? Math.round(activePoint.value) : activePoint.value.toFixed(1)}{' '}
            {series.unit}
          </span>
        </div>
        <span
          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
            isActiveInSafeZone
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {isActiveInSafeZone ? 'Inside Safe Zone' : 'Above Safe Zone — Auto-Filtered'}
        </span>
      </div>

      {/* Smooth SVG Chart */}
      <div className="w-full space-y-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-h-[170px] sm:min-h-[220px] select-none"
          role="img"
          aria-label={`${series.title} trend chart for ${range}`}
          data-testid="trend-chart-svg"
        >
          <defs>
            <linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.18" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines & Y Labels */}
          {yTicks.map((tick) => {
            const y = valueToY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[13px] font-mono"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Shaded Green Safe Zone Band */}
          <rect
            x={padLeft}
            y={safeTopY}
            width={plotW}
            height={safeBandHeight}
            fill="rgba(16, 185, 129, 0.14)"
            rx="4"
          />
          <line
            x1={padLeft}
            y1={safeTopY}
            x2={width - padRight}
            y2={safeTopY}
            stroke="rgba(5, 150, 105, 0.35)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <text
            x={width - padRight - 8}
            y={safeTopY + 18}
            textAnchor="end"
            className="fill-emerald-800 text-[13px] font-semibold"
          >
            Safe Zone
          </text>

          {/* Area Fill & Smooth Line */}
          <path d={areaPath} fill="url(#trendAreaGrad)" />
          <path
            d={linePath}
            fill="none"
            stroke={lineColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Data Points */}
          {chartPoints.map((pt, idx) => {
            const inSafe = pt.value >= series.safeMin && pt.value <= series.safeMax;
            const isSelected =
              hoveredIdx === idx || (hoveredIdx === null && idx === chartPoints.length - 1);

            return (
              <g key={pt.label}>
                {/* Hover / Tap Hit Target */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={22}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onClick={() => setHoveredIdx(idx)}
                />

                {/* Visible Point Dot */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 6.5 : 4.5}
                  fill={inSafe ? '#FFFFFF' : '#FEF3C7'}
                  stroke={inSafe ? lineColor : '#D97706'}
                  strokeWidth={isSelected ? 3 : 2.5}
                  className="pointer-events-none transition-all duration-150"
                />
              </g>
            );
          })}
        </svg>

        {/* Crisp HTML X-Axis Time Labels */}
        <div className="flex items-center justify-between pl-8 sm:pl-11 pr-1 sm:pr-2 text-[11px] sm:text-xs font-medium text-slate-500">
          {series.points.map((pt, idx) => (
            <button
              key={pt.label}
              type="button"
              onClick={() => setHoveredIdx(idx)}
              className={`px-1 py-0.5 rounded transition-colors cursor-pointer ${
                (hoveredIdx === idx || (hoveredIdx === null && idx === series.points.length - 1))
                  ? 'text-slate-900 font-bold'
                  : 'hover:text-slate-800'
              }`}
            >
              {pt.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
