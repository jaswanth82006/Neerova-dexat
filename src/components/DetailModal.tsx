import {
  Activity,
  AlertCircle,
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  Cpu,
  Droplet,
  Droplets,
  Lock,
  RefreshCw,
  RotateCcw,
  Unlock,
  Wifi,
  Wrench,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import {
  getFilterStatusTone,
  type ActivityLogEntry,
  type EvaluatedMetric,
  type FilterHealthItem,
  type IotNodeTelemetry,
  type PurificationStage,
  type SystemEvaluation,
  type TankStatus,
  type WaterReadings,
} from '../utils/waterQuality';

export type DetailPopupTarget =
  | { type: 'metric'; metricId: EvaluatedMetric['id'] }
  | { type: 'stage'; stageId: PurificationStage['id'] }
  | { type: 'valve' }
  | { type: 'recirculation' }
  | { type: 'tank' }
  | { type: 'filter'; filterId: FilterHealthItem['id'] }
  | { type: 'log'; logId: string }
  | { type: 'iot' };

interface DetailModalProps {
  target: DetailPopupTarget | null;
  onClose: () => void;
  evaluation: SystemEvaluation;
  readings: WaterReadings;
  tank: TankStatus;
  filters: FilterHealthItem[];
  logs: ActivityLogEntry[];
  iotTelemetry: IotNodeTelemetry;
  onTriggerFlush: () => void;
}

export function DetailModal({
  target,
  onClose,
  evaluation,
  readings,
  tank,
  filters,
  logs,
  iotTelemetry,
  onTriggerFlush,
}: DetailModalProps) {
  useEffect(() => {
    if (!target) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  let title = '';
  let subtitle = '';
  let body: React.ReactNode = null;

  if (target.type === 'metric') {
    const metric = evaluation.metrics.find((m) => m.id === target.metricId);
    if (!metric) return null;
    title = metric.label;
    subtitle = 'Live Sensor Diagnostic Details';

    const statusBadgeClass =
      metric.status === 'High'
        ? 'bg-red-50 text-red-700 border-red-200'
        : metric.status === 'Warning'
          ? 'bg-amber-50 text-amber-800 border-amber-200'
          : metric.id === 'temperature'
            ? 'bg-blue-50 text-blue-700 border-blue-200'
            : 'bg-emerald-50 text-emerald-800 border-emerald-200';

    body = (
      <div className="space-y-4">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Current Reading</p>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold font-mono tabular-nums text-slate-900">
                {metric.valueText}
              </span>
              <span className="text-sm font-semibold text-slate-500">{metric.unit}</span>
            </div>
            <p className="text-sm font-semibold text-slate-700 mt-0.5">{metric.plainLabel}</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${statusBadgeClass}`}
          >
            {metric.status === 'Normal' && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
            {metric.status === 'Warning' && <AlertCircle className="w-4 h-4" aria-hidden="true" />}
            {metric.status === 'High' && <AlertTriangle className="w-4 h-4" aria-hidden="true" />}
            <span>{metric.status}</span>
          </span>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-slate-600">Recommended Safe Range</span>
            <span className="font-mono font-semibold text-slate-900">{metric.safeRangeLabel}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-slate-600">Hardware Probe</span>
            <span className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
              <Droplet className="w-4 h-4 text-blue-500" aria-hidden="true" />
              {metric.sensorName}
            </span>
          </div>
          <div className="pt-1">
            <p className="text-xs font-semibold text-slate-500 mb-1">Technical Notes</p>
            <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-xl p-3 border border-slate-200/80">
              {metric.technicalDetail}
            </p>
          </div>
        </div>
      </div>
    );
  } else if (target.type === 'stage') {
    const stageIndex = evaluation.stages.findIndex((s) => s.id === target.stageId);
    const stage = evaluation.stages[stageIndex];
    if (!stage) return null;
    title = stage.name;
    subtitle = `Purification Stage 0${stageIndex + 1} Diagnostics`;

    body = (
      <div className="space-y-4">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
          <p className="text-xs font-semibold text-slate-500">Function</p>
          <p className="text-base font-bold text-slate-900">{stage.shortRole}</p>
          <p className="text-xs font-mono text-slate-600 pt-1">Spec: {stage.detailMetric}</p>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-slate-600">Current Pipeline Mode</span>
            <span className="font-semibold capitalize text-slate-900">{stage.status}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-slate-600">Live Flow Rate</span>
            <span className="font-mono font-semibold text-blue-700">
              {readings.flowRateLpm.toFixed(1)} L/min
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-slate-600">Raw Intake vs Clean Output</span>
            <span className="font-mono font-semibold text-slate-900">
              {readings.rawIntakeTds} ppm → {Math.round(readings.tds)} ppm
            </span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-slate-600">UV-C Dosage</span>
            <span className="font-mono font-semibold text-slate-900">
              {readings.uvDoseMj.toFixed(1)} mJ/cm²
            </span>
          </div>
        </div>
      </div>
    );
  } else if (target.type === 'valve') {
    const isOpen = evaluation.tapValve === 'OPEN';
    title = 'Clean Water Tap Valve (V1)';
    subtitle = 'Automated Solenoid Safety Interlock';

    body = (
      <div className="space-y-4">
        <div
          className={`rounded-xl border p-4 flex items-center justify-between gap-3 ${
            isOpen ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'
          }`}
        >
          <div>
            <p className="text-xs font-medium text-slate-600">Valve State</p>
            <p
              className={`text-2xl font-extrabold font-mono ${
                isOpen ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {evaluation.tapValve}
            </p>
          </div>
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              isOpen ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
            }`}
          >
            {isOpen ? <Unlock className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          {isOpen
            ? 'All water quality sensors are within safe drinking thresholds. The 12V motorized solenoid valve allows clean water to dispense to the community tap.'
            : 'Safety interlock engaged. The solenoid tap valve remains automatically locked whenever impurities or contamination are detected so unsafe water cannot be dispensed.'}
        </p>

        <div className="flex items-center justify-between py-2 border-t border-slate-100 text-sm">
          <span className="text-slate-600">Dispensing Flow Rate</span>
          <span className="font-mono font-semibold text-slate-900">
            {readings.flowRateLpm.toFixed(1)} L/min
          </span>
        </div>
      </div>
    );
  } else if (target.type === 'recirculation') {
    const isActive = evaluation.recirculationLoop === 'ACTIVE';
    title = 'Recirculation Loop (P2)';
    subtitle = 'Secondary Multi-Pass Filtration Pump';

    body = (
      <div className="space-y-4">
        <div
          className={`rounded-xl border p-4 flex items-center justify-between gap-3 ${
            isActive ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div>
            <p className="text-xs font-medium text-slate-600">Loop Status</p>
            <p
              className={`text-2xl font-extrabold font-mono ${
                isActive ? 'text-amber-800' : 'text-slate-800'
              }`}
            >
              {evaluation.recirculationLoop}
            </p>
          </div>
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              isActive ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-700'
            }`}
          >
            <RefreshCw className={`w-6 h-6 ${isActive ? 'animate-spin' : ''}`} />
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          {isActive
            ? 'Water is actively looping back through the Sediment, Carbon, UF Membrane, and UV Sterilizer stages until turbidity and pH return to safe levels.'
            : 'Recirculation pump is on standby because current water output does not require secondary re-filtering.'}
        </p>

        <div className="flex items-center justify-between py-2 border-t border-slate-100 text-sm">
          <span className="text-slate-600">Raw Intake TDS</span>
          <span className="font-mono font-semibold text-slate-900">
            {readings.rawIntakeTds} ppm
          </span>
        </div>
      </div>
    );
  } else if (target.type === 'tank') {
    title = 'Clean Water Storage Tank';
    subtitle = 'Treated Community Reserve';

    body = (
      <div className="space-y-4">
        <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center">
                <Droplets className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{tank.percentFull}% Full</p>
                <p className="text-xs text-slate-600">
                  {tank.litersAvailable} of {tank.capacityLiters} Liters
                </p>
              </div>
            </div>
          </div>
          <div className="h-3 w-full rounded-full bg-blue-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-500"
              style={{ width: `${tank.percentFull}%` }}
            />
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-slate-600">Intake Flow Rate</span>
            <span className="font-mono font-semibold text-slate-900">
              {readings.flowRateLpm.toFixed(1)} L/min
            </span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-slate-600">Reserve Estimate</span>
            <span className="font-semibold text-slate-900">~78 households daily supply</span>
          </div>
        </div>
      </div>
    );
  } else if (target.type === 'filter') {
    const filter = filters.find((f) => f.id === target.filterId);
    if (!filter) return null;
    const isWarning = getFilterStatusTone(filter.remainingPercent) === 'warning';
    title = filter.name;
    subtitle = 'Cartridge Life & Maintenance Details';

    body = (
      <div className="space-y-4">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Remaining Cartridge Life</span>
            <span
              className={`text-xl font-extrabold font-mono tabular-nums ${
                isWarning ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {filter.remainingPercent}%
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className={`h-full rounded-full ${isWarning ? 'bg-amber-500' : 'bg-emerald-500'}`}
              style={{ width: `${filter.remainingPercent}%` }}
            />
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-slate-600">Estimated Service Remaining</span>
            <span className="font-mono font-semibold text-slate-900 inline-flex items-center gap-1.5">
              <Wrench className="w-4 h-4 text-slate-500" aria-hidden="true" />
              ~{filter.estimatedDaysLeft} days left
            </span>
          </div>
          <div className="py-2">
            <p className="text-xs font-semibold text-slate-500 mb-1">Maintenance Status</p>
            <p className="text-sm text-slate-700">{filter.maintenanceNote}</p>
          </div>
        </div>

        {filter.id === 'sediment' && (
          <button
            type="button"
            onClick={() => {
              onTriggerFlush();
            }}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Run Sediment Backwash Now</span>
          </button>
        )}
      </div>
    );
  } else if (target.type === 'log') {
    const entry = logs.find((l) => l.id === target.logId);
    if (!entry) return null;
    title = 'Activity Event Details';
    subtitle = `${entry.timestamp} · Village Unit #01`;

    const badgeStyle =
      entry.tone === 'safe'
        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
        : entry.tone === 'warning'
          ? 'bg-amber-50 text-amber-800 border-amber-200'
          : 'bg-red-50 text-red-700 border-red-200';

    body = (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${badgeStyle}`}>
            {entry.tone === 'safe' ? 'Safe Event' : entry.tone === 'warning' ? 'Filtering Action' : 'Contamination Alert'}
          </span>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
          <p className="text-base font-bold text-slate-900">{entry.message}</p>
          {entry.detailMessage && (
            <p className="text-sm text-slate-600 font-mono leading-relaxed pt-2 border-t border-slate-200/80">
              {entry.detailMessage}
            </p>
          )}
        </div>
      </div>
    );
  } else if (target.type === 'iot') {
    title = `IoT Node ${iotTelemetry.nodeId}`;
    subtitle = 'Field Hardware & Telemetry Health';

    body = (
      <div className="space-y-3 text-sm">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              MQTT Link
            </p>
            <p className="font-bold text-slate-900 mt-1">{iotTelemetry.protocol}</p>
            <p className="text-xs font-mono text-slate-500 mt-0.5">
              {iotTelemetry.signalStrengthDbm} dBm ({iotTelemetry.signalQualityLabel})
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <BatteryCharging className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
              Solar &amp; Battery
            </p>
            <p className="font-bold text-slate-900 font-mono mt-1">
              {iotTelemetry.batteryPercent}% · {iotTelemetry.solarVoltage.toFixed(1)}V
            </p>
            <p className="text-xs text-emerald-700 mt-0.5">Solar charging active</p>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 inline-flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-slate-500" aria-hidden="true" />
              Controller
            </span>
            <span className="font-mono font-semibold text-slate-900">ESP32-WROOM-32</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600 inline-flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-slate-500" aria-hidden="true" />
              Packets Received
            </span>
            <span className="font-mono font-semibold text-slate-900">
              #{String(iotTelemetry.packetCount).padStart(3, '0')}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600">Continuous Uptime</span>
            <span className="font-mono font-semibold text-slate-900">{iotTelemetry.uptimeLabel}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
        data-testid="detail-popup-modal"
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-xl border border-slate-200 p-5 sm:p-6 space-y-5 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="detail-modal-title" className="text-lg sm:text-xl font-bold text-slate-900">
              {title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {body}
      </div>
    </div>
  );
}
