import test from 'node:test';
import assert from 'node:assert/strict';
import { getGreenInferenceBatch, GREEN_INFERENCE_SAMPLE, GREEN_INFERENCE_SOURCE } from '../src/greenInferenceSample.js';

test('Green Inference dashboard sample is explicitly historical and not GPU or live data', () => {
  assert.equal(GREEN_INFERENCE_SAMPLE.provenance, 'historical-sample');
  assert.equal(GREEN_INFERENCE_SAMPLE.live, false);
  assert.equal(GREEN_INFERENCE_SAMPLE.gpuMeasured, false);
  assert.match(GREEN_INFERENCE_SAMPLE.host, /Apple M1/);
  assert.match(GREEN_INFERENCE_SAMPLE.note, /尚未完成實機量測/);
  assert.match(GREEN_INFERENCE_SOURCE.repository, /tensorrt-triton-inference-template/);
  assert.equal(GREEN_INFERENCE_SOURCE.commit, '66c5dfa9bfea6cb9b1671bbf598c86c95acb0851');
});

test('dashboard sample keeps absent GPU energy, idle power, p95, and cache fields unavailable', () => {
  assert.deepEqual(GREEN_INFERENCE_SAMPLE.unavailableMetrics, {
    energyPerSuccessfulInferenceJ: null,
    idleBaselineW: null,
    p95LatencyMs: null,
    cacheSettings: null,
  });
});

test('batch samples preserve measured p50, p99, throughput, iteration and warmup values', () => {
  assert.deepEqual(GREEN_INFERENCE_SAMPLE.batches.map(({ batchSize }) => batchSize), [1, 8, 32]);
  const batchOne = getGreenInferenceBatch(1);
  const coreMl = batchOne.runtimes.find(({ backend }) => backend === 'ONNX Runtime CoreML');
  assert.equal(batchOne.iterations, 100);
  assert.equal(batchOne.warmup, 20);
  assert.equal(coreMl.p50Ms, 1.615375);
  assert.equal(coreMl.p99Ms, 11.679958);
  assert.equal(coreMl.throughputIps, 511.59510611600336);
});

test('unknown batch sizes safely use the first recorded batch', () => {
  assert.equal(getGreenInferenceBatch(4), GREEN_INFERENCE_SAMPLE.batches[0]);
});
