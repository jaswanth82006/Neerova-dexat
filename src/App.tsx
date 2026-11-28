import { ChevronRight, Droplets, Lock, Unlock } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DetailModal, type DetailPopupTarget } from './components/DetailModal';
import { HeroSafetyBanner } from './components/HeroSafetyBanner';
import { IotTelemetryBar } from './components/IotTelemetryBar';
import { MaintenanceAndLogs } from './components/MaintenanceAndLogs';
import { MetricsGrid } from './components/MetricsGrid';
import { MobileBottomNav, type MobileTab } from './components/MobileBottomNav';
import { PurificationFlowStrip } from './components/PurificationFlowStrip';
import { QualityTrendChart } from './components/QualityTrendChart';
import { TopNav } from './components/TopNav';
import { playStateAlertSound } from './utils/soundAlert';
import {
  appendSparklineSample,
  applyLiveReadingJitter,
  evaluateSystemSafety,
  getInitialActivityLogs,
  getInitialFilterHealth,
  getInitialSparklines,
  getInitialTankStatus,
  getIotNodeTelemetry,
  getScenarioPreset,
  type ActivityLogEntry,
  type FilterHealthItem,
  type SafetyState,
  type SparklineHistory,
  type TankStatus,
} from './utils/waterQuality';

function formatCurrentClock(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function App() {
  const [activeScenario, setActiveScenario] = useState<SafetyState>('safe');
  const [mobileTab, setMobileTab] = useState<MobileTab>('overview');
  const [detailTarget, setDetailTarget] = useState<DetailPopupTarget | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isLiveStreaming, setIsLiveStreaming] = useState<boolean>(true);
  const [tick, setTick] = useState<number>(0);
  const [packetCount, setPacketCount] = useState<number>(1);
  const [lastUpdatedText, setLastUpdatedText] = useState<string>(() => formatCurrentClock());

  const [filters, setFilters] = useState<FilterHealthItem[]>(() => getInitialFilterHealth());
  const [tank] = useState<TankStatus>(() => getInitialTankStatus());
  const [logs, setLogs] = useState<ActivityLogEntry[]>(() => getInitialActivityLogs());
  const [sparklines, setSparklines] = useState<SparklineHistory>(() =>
    getInitialSparklines(getScenarioPreset('safe'))
  );

  useEffect(() => {
    if (!isLiveStreaming) return;
    const interval = window.setInterval(() => {
      setTick((prev) => {
        const nextTick = prev + 1;
        const nextReading = applyLiveReadingJitter(
          getScenarioPreset(activeScenario),
          activeScenario,
          nextTick
        );
        setSparklines((hist) => appendSparklineSample(hist, nextReading));
        return nextTick;
      });
      setPacketCount((prev) => prev + 1);
      setLastUpdatedText(formatCurrentClock());
    }, 3500);
    return () => window.clearInterval(interval);
  }, [activeScenario, isLiveStreaming]);

  const readings = useMemo(() => {
    const preset = getScenarioPreset(activeScenario);
    return applyLiveReadingJitter(preset, activeScenario, tick);
  }, [activeScenario, tick]);

  const evaluation = useMemo(() => {
    return evaluateSystemSafety(readings, activeScenario);
  }, [readings, activeScenario]);

  const iotTelemetry = useMemo(() => {
    return getIotNodeTelemetry(packetCount, isLiveStreaming);
  }, [packetCount, isLiveStreaming]);

  const handleSelectScenario = (nextState: SafetyState) => {
    setActiveScenario(nextState);
    setTick(0);
    const nextReading = getScenarioPreset(nextState);
    setSparklines(getInitialSparklines(nextReading));
    setPacketCount((prev) => prev + 1);
    const nowTime = formatCurrentClock();
    setLastUpdatedText(nowTime);
    playStateAlertSound(nextState, isMuted);

    const logEntry: ActivityLogEntry =
      nextState === 'safe'
        ? {
            id: `log-${Date.now()}`,
            timestamp: nowTime,
            tone: 'safe',
            message: 'Water verified safe; clean dispensing tap opened',
            detailMessage: 'pH 7.2, 1.4 NTU, 168 ppm confirmed within safe band',
          }
        : nextState === 'filtering'
          ? {
              id: `log-${Date.now()}`,
              timestamp: nowTime,
              tone: 'warning',
              message: 'Cloudiness detected; water routed to recirculation loop',
              detailMessage: 'Turbidity 6.8 NTU · Tap locked during secondary filtration',
            }
          : {
              id: `log-${Date.now()}`,
              timestamp: nowTime,
              tone: 'unsafe',
              message: 'High contamination alert; clean water tap automatically locked',
              detailMessage: 'pH 9.2, 16.4 NTU, 845 ppm · Emergency bypass active',
            };

    setLogs((prev) => [logEntry, ...prev.slice(0, 5)]);
  };

  const handlePollNow = () => {
    const nextTick = tick + 1;
    const nextReading = applyLiveReadingJitter(
      getScenarioPreset(activeScenario),
      activeScenario,
      nextTick
    );
    setTick(nextTick);
    setPacketCount((prev) => prev + 1);
    setSparklines((hist) => appendSparklineSample(hist, nextReading));
    setLastUpdatedText(formatCurrentClock());
  };

  const handleTriggerFlush = () => {
    const nowTime = formatCurrentClock();
    setFilters((prev) =>
      prev.map((item) =>
        item.id === 'sediment'
          ? {
              ...item,
              remainingPercent: Math.min(96, item.remainingPercent + 6),
              maintenanceNote: `Backwash completed at ${nowTime}`,
            }
          : item
      )
    );
    setLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        timestamp: nowTime,
        tone: 'safe',
        message: 'Sediment filter backwash cycle completed successfully',
        detailMessage: 'Differential pressure restored across primary cartridge',
      },
      ...prev.slice(0, 5),
    ]);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 flex flex-col pb-20 md:pb-0">
      <TopNav
        isMuted={isMuted}
        onToggleMute={() => setIsMuted((prev) => !prev)}
        lastUpdatedText={lastUpdatedText}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {/* IoT Node Telemetry Bar */}
        <div className={mobileTab === 'system' ? 'block' : 'hidden md:block'}>
          <IotTelemetryBar
            telemetry={iotTelemetry}
            isLiveStreaming={isLiveStreaming}
            onToggleStream={() => setIsLiveStreaming((prev) => !prev)}
            onPollNow={handlePollNow}
            onInspectNode={() => setDetailTarget({ type: 'iot' })}
          />
        </div>

        {/* Overview Section: Hero Banner + 2x2 Metrics */}
        <div className={mobileTab === 'overview' ? 'space-y-4 sm:space-y-6' : 'hidden md:block space-y-6'}>
          <HeroSafetyBanner
            evaluation={evaluation}
            activeScenario={activeScenario}
            onSelectScenario={handleSelectScenario}
            lastUpdatedText={lastUpdatedText}
          />

          <MetricsGrid
            metrics={evaluation.metrics}
            sparklines={sparklines}
            onSelectMetric={(metricId) => setDetailTarget({ type: 'metric', metricId })}
          />

          {/* Compact Mobile Quick Summary Card */}
          <div className="md:hidden bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setDetailTarget({ type: 'valve' })}
              className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  evaluation.tapValve === 'OPEN'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-red-50 text-red-700'
                }`}
                aria-hidden="true"
              >
                {evaluation.tapValve === 'OPEN' ? (
                  <Unlock className="w-5 h-5" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 truncate">
                  Tap Valve: <span className="font-bold text-slate-900">{evaluation.tapValve}</span>
                </p>
                <p className="text-xs font-mono text-blue-700 font-semibold flex items-center gap-1 mt-0.5">
                  <Droplets className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Tank {tank.percentFull}% ({tank.litersAvailable} L)</span>
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMobileTab('system')}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>System</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* System Section: Purification Pipeline */}
        <div className={mobileTab === 'system' ? 'space-y-4 sm:space-y-6' : 'hidden md:block space-y-6'}>
          <PurificationFlowStrip
            evaluation={evaluation}
            readings={readings}
            onSelectStage={(stageId) => setDetailTarget({ type: 'stage', stageId })}
            onSelectValve={() => setDetailTarget({ type: 'valve' })}
            onSelectRecirculation={() => setDetailTarget({ type: 'recirculation' })}
          />
        </div>

        {/* Desktop Maintenance & Logs Split */}
        <div className="hidden md:block">
          <MaintenanceAndLogs
            tank={tank}
            filters={filters}
            logs={logs}
            onSelectTank={() => setDetailTarget({ type: 'tank' })}
            onSelectFilter={(filterId) => setDetailTarget({ type: 'filter', filterId })}
            onSelectLog={(logId) => setDetailTarget({ type: 'log', logId })}
          />
        </div>

        {/* Mobile-only Maintenance (when System tab active) */}
        {mobileTab === 'system' && (
          <div className="md:hidden">
            <MaintenanceAndLogs
              tank={tank}
              filters={filters}
              logs={logs}
              onSelectTank={() => setDetailTarget({ type: 'tank' })}
              onSelectFilter={(filterId) => setDetailTarget({ type: 'filter', filterId })}
              onSelectLog={(logId) => setDetailTarget({ type: 'log', logId })}
              mobileSection="maintenance"
            />
          </div>
        )}

        {/* History Section: Trend Chart + Activity Logs */}
        <div className={mobileTab === 'history' ? 'space-y-4 sm:space-y-6' : 'hidden md:block'}>
          <QualityTrendChart />
        </div>

        {mobileTab === 'history' && (
          <div className="md:hidden">
            <MaintenanceAndLogs
              tank={tank}
              filters={filters}
              logs={logs}
              onSelectTank={() => setDetailTarget({ type: 'tank' })}
              onSelectFilter={(filterId) => setDetailTarget({ type: 'filter', filterId })}
              onSelectLog={(logId) => setDetailTarget({ type: 'log', logId })}
              mobileSection="logs"
            />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <p>
            NEEROVA MONITOR Rural Water IoT Prototype · Village Unit #01, Jharkhand
          </p>
          <p>
            Test with safe sample water; always confirm drinking-water safety with certified laboratory validation.
          </p>
        </div>
      </footer>

      <MobileBottomNav
        activeTab={mobileTab}
        onChangeTab={setMobileTab}
        hasAlertBadge={activeScenario === 'unsafe'}
      />

      <DetailModal
        target={detailTarget}
        onClose={() => setDetailTarget(null)}
        evaluation={evaluation}
        readings={readings}
        tank={tank}
        filters={filters}
        logs={logs}
        iotTelemetry={iotTelemetry}
        onTriggerFlush={handleTriggerFlush}
      />
    </div>
  );
}
