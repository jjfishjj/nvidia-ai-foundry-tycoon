import { useEffect, useMemo, useState } from 'react';
import { Activity, BarChart3, Cpu, ExternalLink, Leaf, Server, Timer, X, Zap } from 'lucide-react';
import { getGreenInferenceBatch, GREEN_INFERENCE_SAMPLE, GREEN_INFERENCE_SOURCE } from './greenInferenceSample.js';

const formatMetric = (value, digits = 1) => Number(value).toLocaleString('zh-TW', {
  minimumFractionDigits: digits,
  maximumFractionDigits: digits,
});

export default function GreenInferencePanel({ onClose }) {
  const [batchSize, setBatchSize] = useState(1);
  const batch = useMemo(() => getGreenInferenceBatch(batchSize), [batchSize]);
  const fastest = useMemo(() => [...batch.runtimes].sort((a, b) => b.throughputIps - a.throughputIps)[0], [batch]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="green-benchmark-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="green-benchmark-panel" role="dialog" aria-modal="true" aria-labelledby="green-benchmark-title">
        <header className="green-benchmark-header">
          <div className="green-benchmark-heading">
            <span className="green-benchmark-icon"><Leaf size={17} /></span>
            <div>
              <div className="green-benchmark-eyebrow"><span /> GREEN INFERENCE · 基準測試資料</div>
              <h2 id="green-benchmark-title">綠色推論儀表板</h2>
            </div>
          </div>
          <span className="green-sample-badge">歷史樣本 · 非即時</span>
          <button className="green-benchmark-close" onClick={onClose} aria-label="關閉綠色推論儀表板"><X size={17} /></button>
        </header>

        <div className="green-provenance-banner">
          <Cpu size={15} />
          <span><b>Apple M1 歷史實測 · 非 NVIDIA GPU</b><small>{GREEN_INFERENCE_SAMPLE.model} · {GREEN_INFERENCE_SAMPLE.host}</small></span>
          <span className="green-provenance-warning">不是即時資料，也不是 GPU 能耗實測</span>
        </div>

        <div className="green-metric-grid" aria-label="基準指標與可用狀態">
          <article className="green-metric-card unavailable"><span><Zap size={12} />每次成功推論能耗</span><b>未量測</b><small>來源沒有推論能耗讀數</small></article>
          <article className="green-metric-card unavailable"><span><Activity size={12} />GPU 閒置功耗基線</span><b>未量測</b><small>沒有 GPU 功率與閒置樣本</small></article>
          <article className="green-metric-card unavailable"><span><Timer size={12} />P95 延遲</span><b>未提供</b><small>來源提供 P50／P90／P99，沒有 P95</small></article>
          <article className="green-metric-card"><span><BarChart3 size={12} />批次 {batch.batchSize} 最高吞吐量</span><b>{formatMetric(fastest.throughputIps)} <small>推論 / 秒</small></b><small> {fastest.backend} · 歷史樣本</small></article>
        </div>

        <section className="green-batch-section" aria-label="選擇基準測試批次大小">
          <div className="green-section-heading"><div><b>來源結果 · 批次比較</b><small>只顯示來源檔中標記為可用的實測後端</small></div><span>{batch.iterations} 次測量 · {batch.warmup} 次暖機</span></div>
          <div className="green-batch-tabs" role="group" aria-label="批次大小">
            {GREEN_INFERENCE_SAMPLE.batches.map((entry) => <button key={entry.batchSize} type="button" aria-pressed={batchSize === entry.batchSize} className={batchSize === entry.batchSize ? 'active' : ''} onClick={() => setBatchSize(entry.batchSize)}>批次 {entry.batchSize}</button>)}
          </div>
          <p className="green-table-scroll-hint">表格可左右滑動查看更多</p>
          <div className="green-results-table-wrap" role="region" aria-label="基準比較表格，可左右捲動" tabIndex={0}>
            <table className="green-results-table">
              <thead><tr><th scope="col">推論後端</th><th scope="col">P50 延遲</th><th scope="col">P99 延遲</th><th scope="col">吞吐量</th></tr></thead>
              <tbody>{batch.runtimes.map((runtime) => <tr key={runtime.backend} className={runtime.backend === fastest.backend ? 'fastest' : ''}>
                <th scope="row">{runtime.backend}{runtime.backend === fastest.backend && <small>此批次最快</small>}</th>
                <td>{formatMetric(runtime.p50Ms, 2)} <small>ms</small></td>
                <td>{formatMetric(runtime.p99Ms, 2)} <small>ms</small></td>
                <td>{formatMetric(runtime.throughputIps)} <small>推論 / 秒</small></td>
              </tr>)}</tbody>
            </table>
          </div>
        </section>

        <div className="green-missing-grid">
          <div><Server size={13} /><span>TensorRT／Triton GPU 結果</span><b>尚無實機量測</b></div>
          <div><Activity size={13} /><span>Triton 快取設定</span><b>來源未記錄</b></div>
          <div><Zap size={13} /><span>每次成功推論能耗</span><b>來源未提供</b></div>
        </div>

        <footer className="green-benchmark-footer">
          <p>{GREEN_INFERENCE_SAMPLE.note} 歷史數據在來源 README 中標示為舊版 Apple M1 結果；來源明訂缺失的 GPU 數據不得以估算值補上。</p>
          <a href={GREEN_INFERENCE_SOURCE.results} target="_blank" rel="noreferrer">查看原始結果 <ExternalLink size={12} /></a>
        </footer>
      </section>
    </div>
  );
}
