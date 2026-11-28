import { BatteryCharging, Cpu, Pause, Play, RefreshCw, Wifi } from 'lucide-react';
import type { IotNodeTelemetry } from '../utils/waterQuality';

interface IotTelemetryBarProps {
  telemetry: IotNodeTelemetry;
  isLiveStreaming: boolean;
  onToggleStream: () => void;
  onPollNow: () => void;
  onInspectNode: () => void;
}

export function IotTelemetryBar({
  telemetry,
  isLiveStreaming,
  onToggleStream,
  onPollNow,
  onInspectNode,
}: IotTelemetryBarProps) {
  return (
    <section
      aria-label="IoT hardware node telemetry"
      data-testid="iot-telemetry-bar"
      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3"
    >
      {/* Clickable Hardware Telemetry Specs */}
      <button
        type="button"
        onClick={onInspectNode}
        aria-label={`Inspect IoT node ${telemetry.nodeId} details`}
        className="text-left rounded-xl hover:bg-slate-50 p-1.5 -m-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm"
      >
        <div className="flex items-center gap-2 text-slate-800 font-semibold">
          <Cpu className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
          <span className="font-mono">{telemetry.nodeId}</span>
        </div>

        <div className="flex items-center gap-2 text-slate-700">
          <Wifi
            className={`w-4 h-4 shrink-0 ${
              isLiveStreaming ? 'text-emerald-600' : 'text-amber-600'
            }`}
            aria-hidden="true"
          />
          <span className="font-medium">{telemetry.protocol}</span>
          <span className="hidden sm:inline font-mono text-xs text-slate-500 tabular-nums">
            ({telemetry.signalStrengthDbm} dBm)
          </span>
        </div>

        <div className="flex items-center gap-2 text-slate-700">
          <BatteryCharging className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
          <span className="font-mono tabular-nums font-medium">
            Solar {telemetry.batteryPercent}%
          </span>
          <span className="hidden sm:inline font-mono text-xs text-slate-500 tabular-nums">
            · {telemetry.solarVoltage.toFixed(1)}V
          </span>
        </div>

        <div className="flex items-center gap-2 text-slate-600 font-mono text-xs tabular-nums">
          <span>Packets: #{String(telemetry.packetCount).padStart(3, '0')}</span>
          <span aria-hidden="true" className="hidden sm:inline text-slate-300">·</span>
          <span className="hidden sm:inline">Uptime {telemetry.uptimeLabel}</span>
        </div>
      </button>

      {/* Live Stream Controls */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleStream}
          aria-pressed={isLiveStreaming}
          className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
            isLiveStreaming
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
              : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
          }`}
        >
          {isLiveStreaming ? (
            <>
              <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Pause Stream</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Resume Stream</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onPollNow}
          className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Poll Now</span>
        </button>
      </div>
    </section>
  );
}
