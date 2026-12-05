// Curated from results/bench-b{1,8,32}.json in the source repository.
// These are historical Apple M1 measurements, not live data and not NVIDIA GPU results.
export const GREEN_INFERENCE_SOURCE = Object.freeze({
  repository: 'https://github.com/jjfishjj/tensorrt-triton-inference-template',
  results: 'https://github.com/jjfishjj/tensorrt-triton-inference-template/tree/master/results',
  readme: 'https://github.com/jjfishjj/tensorrt-triton-inference-template/blob/master/README.md',
  commit: '66c5dfa9bfea6cb9b1671bbf598c86c95acb0851',
  license: 'MIT',
});

export const GREEN_INFERENCE_SAMPLE = Object.freeze({
  provenance: 'historical-sample',
  live: false,
  gpuMeasured: false,
  model: 'ResNet-18',
  host: 'Apple M1 · macOS 26.5.2 · Python 3.13.7',
  note: '來源 README 指出 NVIDIA GPU、TensorRT 與 Triton 尚未完成實機量測；已提交的結果為 Apple M1 歷史資料。',
  unavailableMetrics: Object.freeze({
    energyPerSuccessfulInferenceJ: null,
    idleBaselineW: null,
    p95LatencyMs: null,
    cacheSettings: null,
  }),
  batches: Object.freeze([
    Object.freeze({
      batchSize: 1,
      iterations: 100,
      warmup: 20,
      runtimes: Object.freeze([
        Object.freeze({ backend: 'PyTorch CPU', p50Ms: 23.815292, p99Ms: 111.180542, throughputIps: 36.41373890091987 }),
        Object.freeze({ backend: 'PyTorch MPS', p50Ms: 7.466167, p99Ms: 20.33225, throughputIps: 124.40965766842675 }),
        Object.freeze({ backend: 'ONNX Runtime CoreML', p50Ms: 1.615375, p99Ms: 11.679958, throughputIps: 511.59510611600336 }),
      ]),
    }),
    Object.freeze({
      batchSize: 8,
      iterations: 40,
      warmup: 10,
      runtimes: Object.freeze([
        Object.freeze({ backend: 'PyTorch CPU', p50Ms: 156.173209, p99Ms: 284.825542, throughputIps: 47.41050428261848 }),
        Object.freeze({ backend: 'PyTorch MPS', p50Ms: 31.430125, p99Ms: 39.464458, throughputIps: 253.86360353319466 }),
        Object.freeze({ backend: 'ONNX Runtime CoreML', p50Ms: 5.949459, p99Ms: 9.552542, throughputIps: 1256.8033909560932 }),
      ]),
    }),
    Object.freeze({
      batchSize: 32,
      iterations: 15,
      warmup: 5,
      runtimes: Object.freeze([
        Object.freeze({ backend: 'PyTorch CPU', p50Ms: 1480.642833, p99Ms: 2608.025875, throughputIps: 20.503157194336943 }),
        Object.freeze({ backend: 'PyTorch MPS', p50Ms: 136.314042, p99Ms: 210.261625, throughputIps: 222.19076217048683 }),
        Object.freeze({ backend: 'ONNX Runtime CoreML', p50Ms: 19.9615, p99Ms: 23.152917, throughputIps: 1583.0114274099128 }),
      ]),
    }),
  ]),
});

export function getGreenInferenceBatch(batchSize) {
  return GREEN_INFERENCE_SAMPLE.batches.find((batch) => batch.batchSize === Number(batchSize))
    ?? GREEN_INFERENCE_SAMPLE.batches[0];
}
