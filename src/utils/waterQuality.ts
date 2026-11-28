export type SafetyState = 'safe' | 'filtering' | 'unsafe';
export type ViewMode = 'simple' | 'detailed';
export type MetricStatus = 'Normal' | 'Warning' | 'High';
export type TrendMetric = 'ph' | 'turbidity' | 'tds';
export type TrendRange = 'today' | '7d' | '30d';

export interface WaterReadings {
  ph: number;
  turbidity: number; // NTU
  tds: number; // ppm
  temperature: number; // °C
  flowRateLpm: number; // Liters per minute (detailed view)
  uvDoseMj: number; // mJ/cm² (detailed view)
  rawIntakeTds: number; // ppm before filtration (detailed view)
}

export interface EvaluatedMetric {
  id: 'ph' | 'turbidity' | 'tds' | 'temperature';
  label: string;
  valueText: string;
  unit: string;
  numericValue: number;
  safeRangeLabel: string;
  plainLabel: string;
  status: MetricStatus;
  progressPercent: number; // 0..100 position along visual gauge
  safeBandStartPercent: number;
  safeBandEndPercent: number;
  technicalDetail: string;
  sensorName: string;
}

export interface PurificationStage {
  id: 'sediment' | 'carbon' | 'uf' | 'uv';
  name: string;
  shortRole: string;
  status: 'active' | 'recirculating' | 'halted';
  detailMetric: string;
}

export interface FilterHealthItem {
  id: 'sediment' | 'carbon' | 'uv_lamp';
  name: string;
  remainingPercent: number;
  estimatedDaysLeft: number;
  maintenanceNote: string;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  tone: 'safe' | 'warning' | 'unsafe';
  message: string;
  detailMessage?: string;
}

export interface TankStatus {
  percentFull: number;
  litersAvailable: number;
  capacityLiters: number;
}

export interface SystemEvaluation {
  safetyState: SafetyState;
  tapValve: 'OPEN' | 'LOCKED';
  recirculationLoop: 'STANDBY' | 'ACTIVE';
  headline: string;
  subtext: string;
  statusBadge: string;
  metrics: EvaluatedMetric[];
  stages: PurificationStage[];
}

export interface TrendDataPoint {
  label: string;
  value: number;
}

export interface TrendSeries {
  metric: TrendMetric;
  range: TrendRange;
  title: string;
  unit: string;
  safeMin: number;
  safeMax: number;
  scaleMin: number;
  scaleMax: number;
  safeZoneLabel: string;
  points: TrendDataPoint[];
}

export interface SparklineHistory {
  ph: number[];
  turbidity: number[];
  tds: number[];
  temperature: number[];
}

export interface IotNodeTelemetry {
  nodeId: string;
  firmware: string;
  protocol: string;
  signalStrengthDbm: number;
  signalQualityLabel: string;
  batteryPercent: number;
  solarCharging: boolean;
  solarVoltage: number;
  uptimeLabel: string;
  packetCount: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function evaluatePh(ph: number): EvaluatedMetric {
  // Visual gauge spans pH 4.0 to 10.5; safe band is 6.5 to 8.5
  const scaleMin = 4.0;
  const scaleMax = 10.5;
  const progressPercent = clamp(((ph - scaleMin) / (scaleMax - scaleMin)) * 100, 3, 97);
  const safeBandStartPercent = ((6.5 - scaleMin) / (scaleMax - scaleMin)) * 100;
  const safeBandEndPercent = ((8.5 - scaleMin) / (scaleMax - scaleMin)) * 100;

  let status: MetricStatus = 'Normal';
  let plainLabel = 'Balanced';

  if (ph < 6.0 || ph > 9.0) {
    status = 'High';
    plainLabel = ph < 6.0 ? 'Too Acidic' : 'Too Alkaline';
  } else if (ph < 6.5 || ph > 8.5) {
    status = 'Warning';
    plainLabel = ph < 6.5 ? 'Slightly Acidic' : 'Slightly Alkaline';
  }

  return {
    id: 'ph',
    label: 'pH Level',
    valueText: ph.toFixed(1),
    unit: 'pH',
    numericValue: ph,
    safeRangeLabel: '6.5 – 8.5',
    plainLabel,
    status,
    progressPercent,
    safeBandStartPercent,
    safeBandEndPercent,
    technicalDetail: 'BIS IS 10500 limit: 6.5–8.5 · Probe voltage 1.98V',
    sensorName: 'SEN0161 Glass Probe',
  };
}

export function evaluateTurbidity(ntu: number): EvaluatedMetric {
  // Visual gauge spans 0 to 20 NTU; safe band is 0 to 5 NTU
  const scaleMin = 0;
  const scaleMax = 20;
  const progressPercent = clamp(((ntu - scaleMin) / (scaleMax - scaleMin)) * 100, 3, 97);

  let status: MetricStatus = 'Normal';
  let plainLabel = 'Crystal Clear';

  if (ntu > 10) {
    status = 'High';
    plainLabel = 'Muddy / Unsafe';
  } else if (ntu >= 5) {
    status = 'Warning';
    plainLabel = 'Slightly Cloudy';
  } else if (ntu >= 2.5) {
    status = 'Normal';
    plainLabel = 'Clear Water';
  }

  return {
    id: 'turbidity',
    label: 'Turbidity (Cloudiness)',
    valueText: ntu.toFixed(1),
    unit: 'NTU',
    numericValue: ntu,
    safeRangeLabel: 'Under 5 NTU',
    plainLabel,
    status,
    progressPercent,
    safeBandStartPercent: 0,
    safeBandEndPercent: (5 / scaleMax) * 100,
    technicalDetail: 'Nephelometric optical scatter · Target < 1.5 NTU post-UF',
    sensorName: 'TS-300B Optical Sensor',
  };
}

export function evaluateTds(ppm: number): EvaluatedMetric {
  // Visual gauge spans 0 to 1000 ppm; safe band is 50 to 500 ppm
  const scaleMin = 0;
  const scaleMax = 1000;
  const progressPercent = clamp(((ppm - scaleMin) / (scaleMax - scaleMin)) * 100, 3, 97);

  let status: MetricStatus = 'Normal';
  let plainLabel = 'Healthy Minerals';

  if (ppm > 600 || ppm < 30) {
    status = 'High';
    plainLabel = ppm > 600 ? 'Excess Minerals' : 'Too Low Minerals';
  } else if (ppm > 500 || ppm < 50) {
    status = 'Warning';
    plainLabel = ppm > 500 ? 'Elevated Minerals' : 'Low Minerals';
  }

  return {
    id: 'tds',
    label: 'TDS (Dissolved Minerals)',
    valueText: Math.round(ppm).toString(),
    unit: 'ppm',
    numericValue: ppm,
    safeRangeLabel: '50 – 500 ppm',
    plainLabel,
    status,
    progressPercent,
    safeBandStartPercent: (50 / scaleMax) * 100,
    safeBandEndPercent: (500 / scaleMax) * 100,
    technicalDetail: 'EC conductivity compensated @ 25°C · Heavy metal screen',
    sensorName: 'DFRobot TDS Meter V1.0',
  };
}

export function evaluateTemperature(celsius: number): EvaluatedMetric {
  // Visual gauge spans 10°C to 45°C; normal rural groundwater ambient 15–32°C
  const scaleMin = 10;
  const scaleMax = 45;
  const progressPercent = clamp(((celsius - scaleMin) / (scaleMax - scaleMin)) * 100, 3, 97);

  let status: MetricStatus = 'Normal';
  let plainLabel = 'Ambient';

  if (celsius > 35 || celsius < 10) {
    status = 'Warning';
    plainLabel = celsius > 35 ? 'Warm Water' : 'Very Cold';
  } else if (celsius >= 28) {
    plainLabel = 'Mildly Warm';
  }

  return {
    id: 'temperature',
    label: 'Water Temperature',
    valueText: celsius.toFixed(1),
    unit: '°C',
    numericValue: celsius,
    safeRangeLabel: '15 – 32 °C',
    plainLabel,
    status,
    progressPercent,
    safeBandStartPercent: ((15 - scaleMin) / (scaleMax - scaleMin)) * 100,
    safeBandEndPercent: ((32 - scaleMin) / (scaleMax - scaleMin)) * 100,
    technicalDetail: 'Used for pH & TDS thermal compensation · Waterproof probe',
    sensorName: 'DS18B20 Stainless Probe',
  };
}

export function evaluateSystemSafety(
  readings: WaterReadings,
  modeOverride?: SafetyState
): SystemEvaluation {
  const phMetric = evaluatePh(readings.ph);
  const turbidityMetric = evaluateTurbidity(readings.turbidity);
  const tdsMetric = evaluateTds(readings.tds);
  const tempMetric = evaluateTemperature(readings.temperature);

  const metrics = [phMetric, turbidityMetric, tdsMetric, tempMetric];

  let safetyState: SafetyState = 'safe';
  if (modeOverride) {
    safetyState = modeOverride;
  } else if (metrics.some((m) => m.status === 'High')) {
    safetyState = 'unsafe';
  } else if (metrics.some((m) => m.status === 'Warning')) {
    safetyState = 'filtering';
  }

  const tapValve: 'OPEN' | 'LOCKED' = safetyState === 'safe' ? 'OPEN' : 'LOCKED';
  const recirculationLoop: 'STANDBY' | 'ACTIVE' =
    safetyState === 'filtering' ? 'ACTIVE' : 'STANDBY';

  const stageStatus: PurificationStage['status'] =
    safetyState === 'safe'
      ? 'active'
      : safetyState === 'filtering'
        ? 'recirculating'
        : 'halted';

  const stages: PurificationStage[] = [
    {
      id: 'sediment',
      name: 'Sediment Filter',
      shortRole: 'Removes sand, silt & mine dust',
      status: stageStatus,
      detailMetric: '5-micron PP spun cartridge',
    },
    {
      id: 'carbon',
      name: 'Carbon Filter',
      shortRole: 'Traps chemicals, odor & chlorine',
      status: stageStatus,
      detailMetric: 'Activated coconut shell block',
    },
    {
      id: 'uf',
      name: 'UF Membrane',
      shortRole: 'Blocks fine particles & bacteria',
      status: stageStatus,
      detailMetric: '0.01-micron hollow fiber',
    },
    {
      id: 'uv',
      name: 'UV Sterilizer',
      shortRole: 'Neutralizes germs & pathogens',
      status: stageStatus,
      detailMetric: `${readings.uvDoseMj.toFixed(1)} mJ/cm² UV-C`,
    },
  ];

  if (safetyState === 'safe') {
    return {
      safetyState,
      tapValve,
      recirculationLoop,
      headline: 'SAFE TO DRINK',
      subtext: 'Clean water valve is OPEN. All quality levels are normal.',
      statusBadge: 'Dispensing Active',
      metrics,
      stages,
    };
  }

  if (safetyState === 'filtering') {
    return {
      safetyState,
      tapValve,
      recirculationLoop,
      headline: 'PURIFYING WATER',
      subtext: 'Water is being re-filtered to remove impurities. Please wait.',
      statusBadge: 'Recirculation Loop Active',
      metrics,
      stages,
    };
  }

  return {
    safetyState,
    tapValve,
    recirculationLoop,
    headline: 'UNSAFE WATER — DO NOT DRINK',
    subtext: 'High contamination detected. Dispensing tap is automatically LOCKED.',
    statusBadge: 'Tap Valve Locked',
    metrics,
    stages,
  };
}

export function getScenarioPreset(state: SafetyState): WaterReadings {
  switch (state) {
    case 'safe':
      return {
        ph: 7.2,
        turbidity: 1.4,
        tds: 168,
        temperature: 26.5,
        flowRateLpm: 4.2,
        uvDoseMj: 42.8,
        rawIntakeTds: 540,
      };
    case 'filtering':
      return {
        ph: 6.4,
        turbidity: 6.8,
        tds: 460,
        temperature: 27.1,
        flowRateLpm: 2.8,
        uvDoseMj: 39.4,
        rawIntakeTds: 710,
      };
    case 'unsafe':
      return {
        ph: 9.2,
        turbidity: 16.4,
        tds: 845,
        temperature: 29.4,
        flowRateLpm: 0.0,
        uvDoseMj: 35.0,
        rawIntakeTds: 1120,
      };
  }
}

export function applyLiveReadingJitter(
  base: WaterReadings,
  state: SafetyState,
  tick: number
): WaterReadings {
  // Gentle deterministic wave so readings feel live without breaking state thresholds
  const wave = Math.sin(tick * 0.85);
  const cosWave = Math.cos(tick * 0.6);

  if (state === 'safe') {
    return {
      ...base,
      ph: Number(clamp(base.ph + wave * 0.05, 6.8, 7.6).toFixed(1)),
      turbidity: Number(clamp(base.turbidity + cosWave * 0.12, 0.8, 2.2).toFixed(1)),
      tds: Math.round(clamp(base.tds + wave * 3, 150, 195)),
      temperature: Number(clamp(base.temperature + cosWave * 0.1, 25.8, 27.4).toFixed(1)),
      flowRateLpm: Number(clamp(base.flowRateLpm + wave * 0.1, 3.8, 4.6).toFixed(1)),
    };
  }

  if (state === 'filtering') {
    return {
      ...base,
      ph: Number(clamp(base.ph + wave * 0.05, 6.2, 6.45).toFixed(1)),
      turbidity: Number(clamp(base.turbidity + cosWave * 0.25, 5.4, 7.8).toFixed(1)),
      tds: Math.round(clamp(base.tds + wave * 6, 430, 490)),
      temperature: Number(clamp(base.temperature + cosWave * 0.1, 26.5, 27.8).toFixed(1)),
    };
  }

  return {
    ...base,
    ph: Number(clamp(base.ph + wave * 0.06, 9.05, 9.45).toFixed(1)),
    turbidity: Number(clamp(base.turbidity + cosWave * 0.4, 14.5, 18.2).toFixed(1)),
    tds: Math.round(clamp(base.tds + wave * 9, 810, 880)),
    temperature: Number(clamp(base.temperature + cosWave * 0.1, 28.8, 30.1).toFixed(1)),
  };
}

export function getFilterStatusTone(percent: number): 'healthy' | 'warning' {
  return percent < 25 ? 'warning' : 'healthy';
}

export function getInitialFilterHealth(): FilterHealthItem[] {
  return [
    {
      id: 'sediment',
      name: 'Sediment Cartridge',
      remainingPercent: 82,
      estimatedDaysLeft: 74,
      maintenanceNote: 'Last flushed 3 days ago',
    },
    {
      id: 'carbon',
      name: 'Activated Carbon Block',
      remainingPercent: 64,
      estimatedDaysLeft: 52,
      maintenanceNote: 'Normal mineral & odor adsorption',
    },
    {
      id: 'uv_lamp',
      name: 'UV Sterilizer Lamp',
      remainingPercent: 22,
      estimatedDaysLeft: 14,
      maintenanceNote: 'Below 25% — schedule lamp replacement soon',
    },
  ];
}

export function getInitialTankStatus(): TankStatus {
  return {
    percentFull: 78,
    litersAvailable: 390,
    capacityLiters: 500,
  };
}

export function getInitialActivityLogs(): ActivityLogEntry[] {
  return [
    {
      id: 'log-1',
      timestamp: '10:15 AM',
      tone: 'safe',
      message: 'Water verified safe; tap opened',
      detailMessage: 'pH 7.2, 1.4 NTU, 168 ppm confirmed post-UV',
    },
    {
      id: 'log-2',
      timestamp: '08:40 AM',
      tone: 'warning',
      message: 'High turbidity detected; water recirculated for 4 mins',
      detailMessage: 'Post-monsoon borewell surge peaked at 7.4 NTU',
    },
    {
      id: 'log-3',
      timestamp: '06:30 AM',
      tone: 'safe',
      message: 'Morning self-check passed; storage tank refilled to 78%',
      detailMessage: 'ESP32 node synced with Village Unit #01 gateway',
    },
    {
      id: 'log-4',
      timestamp: 'Yesterday, 05:12 PM',
      tone: 'unsafe',
      message: 'Mining runoff spike blocked; clean tap locked automatically',
      detailMessage: 'Intake TDS hit 890 ppm; flushed to drain bypass',
    },
  ];
}

export function getTrendSeries(metric: TrendMetric, range: TrendRange): TrendSeries {
  if (metric === 'ph') {
    if (range === 'today') {
      return {
        metric,
        range,
        title: 'pH Balance Over Time',
        unit: 'pH',
        safeMin: 6.5,
        safeMax: 8.5,
        scaleMin: 5.5,
        scaleMax: 9.5,
        safeZoneLabel: 'Safe Zone (6.5 – 8.5 pH)',
        points: [
          { label: '06:00', value: 7.1 },
          { label: '08:00', value: 6.8 },
          { label: '10:00', value: 7.0 },
          { label: '12:00', value: 7.3 },
          { label: '14:00', value: 7.2 },
          { label: '16:00', value: 7.4 },
          { label: '18:00', value: 7.2 },
          { label: '20:00', value: 7.2 },
        ],
      };
    }
    if (range === '7d') {
      return {
        metric,
        range,
        title: 'pH Balance Over Time',
        unit: 'pH',
        safeMin: 6.5,
        safeMax: 8.5,
        scaleMin: 5.5,
        scaleMax: 9.5,
        safeZoneLabel: 'Safe Zone (6.5 – 8.5 pH)',
        points: [
          { label: 'Mon', value: 7.1 },
          { label: 'Tue', value: 7.3 },
          { label: 'Wed', value: 6.7 },
          { label: 'Thu', value: 7.0 },
          { label: 'Fri', value: 7.4 },
          { label: 'Sat', value: 7.2 },
          { label: 'Sun', value: 7.2 },
        ],
      };
    }
    return {
      metric,
      range,
      title: 'pH Balance Over Time',
      unit: 'pH',
      safeMin: 6.5,
      safeMax: 8.5,
      scaleMin: 5.5,
      scaleMax: 9.5,
      safeZoneLabel: 'Safe Zone (6.5 – 8.5 pH)',
      points: [
        { label: 'Wk 1', value: 6.9 },
        { label: 'Wk 2', value: 7.1 },
        { label: 'Wk 3', value: 7.4 },
        { label: 'Wk 4', value: 7.0 },
        { label: 'Wk 5', value: 7.3 },
        { label: 'Now', value: 7.2 },
      ],
    };
  }

  if (metric === 'turbidity') {
    if (range === 'today') {
      return {
        metric,
        range,
        title: 'Water Cloudiness (Turbidity)',
        unit: 'NTU',
        safeMin: 0,
        safeMax: 5,
        scaleMin: 0,
        scaleMax: 10,
        safeZoneLabel: 'Safe Zone (Under 5 NTU)',
        points: [
          { label: '06:00', value: 1.8 },
          { label: '08:00', value: 5.6 },
          { label: '10:00', value: 2.1 },
          { label: '12:00', value: 1.5 },
          { label: '14:00', value: 1.3 },
          { label: '16:00', value: 1.6 },
          { label: '18:00', value: 1.4 },
          { label: '20:00', value: 1.4 },
        ],
      };
    }
    if (range === '7d') {
      return {
        metric,
        range,
        title: 'Water Cloudiness (Turbidity)',
        unit: 'NTU',
        safeMin: 0,
        safeMax: 5,
        scaleMin: 0,
        scaleMax: 10,
        safeZoneLabel: 'Safe Zone (Under 5 NTU)',
        points: [
          { label: 'Mon', value: 1.9 },
          { label: 'Tue', value: 2.4 },
          { label: 'Wed', value: 4.8 },
          { label: 'Thu', value: 2.1 },
          { label: 'Fri', value: 1.6 },
          { label: 'Sat', value: 1.5 },
          { label: 'Sun', value: 1.4 },
        ],
      };
    }
    return {
      metric,
      range,
      title: 'Water Cloudiness (Turbidity)',
      unit: 'NTU',
      safeMin: 0,
      safeMax: 5,
      scaleMin: 0,
      scaleMax: 10,
      safeZoneLabel: 'Safe Zone (Under 5 NTU)',
      points: [
        { label: 'Wk 1', value: 2.9 },
        { label: 'Wk 2', value: 2.2 },
        { label: 'Wk 3', value: 3.4 },
        { label: 'Wk 4', value: 1.8 },
        { label: 'Wk 5', value: 1.6 },
        { label: 'Now', value: 1.4 },
      ],
    };
  }

  // TDS
  if (range === 'today') {
    return {
      metric,
      range,
      title: 'Dissolved Minerals (TDS)',
      unit: 'ppm',
      safeMin: 50,
      safeMax: 500,
      scaleMin: 0,
      scaleMax: 750,
      safeZoneLabel: 'Safe Zone (50 – 500 ppm)',
      points: [
        { label: '06:00', value: 184 },
        { label: '08:00', value: 242 },
        { label: '10:00', value: 196 },
        { label: '12:00', value: 174 },
        { label: '14:00', value: 162 },
        { label: '16:00', value: 171 },
        { label: '18:00', value: 169 },
        { label: '20:00', value: 168 },
      ],
    };
  }
  if (range === '7d') {
    return {
      metric,
      range,
      title: 'Dissolved Minerals (TDS)',
      unit: 'ppm',
      safeMin: 50,
      safeMax: 500,
      scaleMin: 0,
      scaleMax: 750,
      safeZoneLabel: 'Safe Zone (50 – 500 ppm)',
      points: [
        { label: 'Mon', value: 192 },
        { label: 'Tue', value: 210 },
        { label: 'Wed', value: 315 },
        { label: 'Thu', value: 204 },
        { label: 'Fri', value: 178 },
        { label: 'Sat', value: 172 },
        { label: 'Sun', value: 168 },
      ],
    };
  }
  return {
    metric,
    range,
    title: 'Dissolved Minerals (TDS)',
    unit: 'ppm',
    safeMin: 50,
    safeMax: 500,
    scaleMin: 0,
    scaleMax: 750,
    safeZoneLabel: 'Safe Zone (50 – 500 ppm)',
    points: [
      { label: 'Wk 1', value: 235 },
      { label: 'Wk 2', value: 210 },
      { label: 'Wk 3', value: 268 },
      { label: 'Wk 4', value: 195 },
      { label: 'Wk 5', value: 180 },
      { label: 'Now', value: 168 },
    ],
  };
}

export function getInitialSparklines(readings: WaterReadings): SparklineHistory {
  return {
    ph: [
      readings.ph - 0.1,
      readings.ph,
      readings.ph + 0.1,
      readings.ph,
      readings.ph - 0.1,
      readings.ph,
      readings.ph,
    ].map((v) => Number(v.toFixed(1))),
    turbidity: [
      Math.max(0.2, readings.turbidity + 0.3),
      Math.max(0.2, readings.turbidity + 0.1),
      readings.turbidity,
      Math.max(0.2, readings.turbidity - 0.1),
      readings.turbidity,
      Math.max(0.2, readings.turbidity + 0.1),
      readings.turbidity,
    ].map((v) => Number(v.toFixed(1))),
    tds: [
      readings.tds + 6,
      readings.tds + 3,
      readings.tds - 2,
      readings.tds + 2,
      readings.tds - 1,
      readings.tds + 1,
      readings.tds,
    ].map((v) => Math.round(v)),
    temperature: [
      readings.temperature - 0.2,
      readings.temperature - 0.1,
      readings.temperature,
      readings.temperature + 0.1,
      readings.temperature,
      readings.temperature - 0.1,
      readings.temperature,
    ].map((v) => Number(v.toFixed(1))),
  };
}

export function appendSparklineSample(
  history: SparklineHistory,
  readings: WaterReadings,
  maxPoints = 10
): SparklineHistory {
  const pushTrim = (arr: number[], val: number) => [...arr, val].slice(-maxPoints);
  return {
    ph: pushTrim(history.ph, Number(readings.ph.toFixed(1))),
    turbidity: pushTrim(history.turbidity, Number(readings.turbidity.toFixed(1))),
    tds: pushTrim(history.tds, Math.round(readings.tds)),
    temperature: pushTrim(history.temperature, Number(readings.temperature.toFixed(1))),
  };
}

export function getIotNodeTelemetry(packetCount: number, isLive: boolean): IotNodeTelemetry {
  const signalDbm = -62 + ((packetCount % 3) - 1);
  return {
    nodeId: 'ESP32-JHK-01',
    firmware: 'SensorNode',
    protocol: isLive ? 'MQTT Connected' : 'Stream Paused',
    signalStrengthDbm: signalDbm,
    signalQualityLabel: signalDbm > -70 ? 'Good 4G' : 'Fair 4G',
    batteryPercent: 94,
    solarCharging: true,
    solarVoltage: 13.1,
    uptimeLabel: '14d 06h',
    packetCount,
  };
}
