import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendSparklineSample,
  applyLiveReadingJitter,
  evaluatePh,
  evaluateSystemSafety,
  evaluateTds,
  evaluateTurbidity,
  getFilterStatusTone,
  getInitialSparklines,
  getIotNodeTelemetry,
  getScenarioPreset,
  getTrendSeries,
} from './waterQuality';

test('safe preset opens tap valve and marks all metrics Normal', () => {
  const readings = getScenarioPreset('safe');
  const evaluation = evaluateSystemSafety(readings);

  assert.equal(evaluation.safetyState, 'safe');
  assert.equal(evaluation.tapValve, 'OPEN');
  assert.equal(evaluation.recirculationLoop, 'STANDBY');
  assert.equal(evaluation.headline, 'SAFE TO DRINK');
  assert.ok(evaluation.metrics.every((m) => m.status === 'Normal'));
});

test('filtering preset locks tap valve and activates recirculation loop', () => {
  const readings = getScenarioPreset('filtering');
  const evaluation = evaluateSystemSafety(readings);

  assert.equal(evaluation.safetyState, 'filtering');
  assert.equal(evaluation.tapValve, 'LOCKED');
  assert.equal(evaluation.recirculationLoop, 'ACTIVE');
  assert.equal(evaluation.headline, 'PURIFYING WATER');
});

test('unsafe preset locks tap valve and flags contaminated readings as High', () => {
  const readings = getScenarioPreset('unsafe');
  const evaluation = evaluateSystemSafety(readings);

  assert.equal(evaluation.safetyState, 'unsafe');
  assert.equal(evaluation.tapValve, 'LOCKED');
  assert.equal(evaluation.recirculationLoop, 'STANDBY');
  assert.equal(evaluation.headline, 'UNSAFE WATER — DO NOT DRINK');
  assert.ok(evaluation.metrics.some((m) => m.status === 'High'));
});

test('individual metric thresholds classify Normal, Warning, and High accurately', () => {
  assert.equal(evaluatePh(7.2).status, 'Normal');
  assert.equal(evaluatePh(6.3).status, 'Warning');
  assert.equal(evaluatePh(9.3).status, 'High');

  assert.equal(evaluateTurbidity(1.4).status, 'Normal');
  assert.equal(evaluateTurbidity(6.5).status, 'Warning');
  assert.equal(evaluateTurbidity(12.0).status, 'High');

  assert.equal(evaluateTds(168).status, 'Normal');
  assert.equal(evaluateTds(540).status, 'Warning');
  assert.equal(evaluateTds(820).status, 'High');
});

test('live reading jitter preserves overall safety classification across ticks', () => {
  for (const state of ['safe', 'filtering', 'unsafe'] as const) {
    const base = getScenarioPreset(state);
    for (let tick = 0; tick < 10; tick++) {
      const jittered = applyLiveReadingJitter(base, state, tick);
      const evaluation = evaluateSystemSafety(jittered);
      assert.equal(
        evaluation.safetyState,
        state,
        `Tick ${tick} drifted out of ${state}`
      );
    }
  }
});

test('filter health turns warning strictly below 25%', () => {
  assert.equal(getFilterStatusTone(25), 'healthy');
  assert.equal(getFilterStatusTone(24), 'warning');
  assert.equal(getFilterStatusTone(82), 'healthy');
});

test('trend series returns valid points and safe zone bounds for all combinations', () => {
  for (const metric of ['ph', 'turbidity', 'tds'] as const) {
    for (const range of ['today', '7d', '30d'] as const) {
      const series = getTrendSeries(metric, range);
      assert.ok(series.points.length >= 6);
      assert.ok(series.safeMin < series.safeMax);
      assert.ok(series.scaleMin <= series.safeMin);
      assert.ok(series.scaleMax >= series.safeMax);
    }
  }
});

test('sparkline buffer caps at maxPoints and appends latest readings', () => {
  const base = getScenarioPreset('safe');
  let history = getInitialSparklines(base);
  assert.equal(history.ph.length, 7);

  for (let i = 0; i < 6; i++) {
    history = appendSparklineSample(history, { ...base, tds: 170 + i }, 10);
  }
  assert.equal(history.tds.length, 10);
  assert.equal(history.tds[9], 175);
});

test('IoT node telemetry reflects live vs paused stream state', () => {
  const liveNode = getIotNodeTelemetry(12, true);
  assert.equal(liveNode.nodeId, 'ESP32-JHK-01');
  assert.equal(liveNode.protocol, 'MQTT Connected');
  assert.equal(liveNode.packetCount, 12);

  const pausedNode = getIotNodeTelemetry(12, false);
  assert.equal(pausedNode.protocol, 'Stream Paused');
});
