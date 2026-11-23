// 任務設定只描述一局的起始條件；既有研究與進度仍由存檔處理。
export const SCENARIOS = [
  {
    id: 'classic', title: '經典開拓', label: '均衡入門',
    description: '資源均衡，依產線順序解決工程警報。',
    start: { money: 1840, flops: 42.8, cooling: 46, temperature: 41.8, progress: 12, rubins: 18, levels: [1, 1, 1, 1] },
    goalId: 'speed', eventOrder: [0, 1, 2, 3, 4, 5, 6, 7],
    sequenceLabel: '晶圓 → CUDA → 工作站 → 叢集',
  },
  {
    id: 'cooling', title: '高溫危機', label: '散熱挑戰',
    description: '起始溫度偏高、資金充足；優先處理液冷與散熱。',
    start: { money: 2400, flops: 45, cooling: 46, temperature: 69, progress: 8, rubins: 15, levels: [1, 1, 1, 1] },
    goalId: 'cool', eventOrder: [3, 4, 7, 0, 5, 2, 1, 6],
    sequenceLabel: '液冷滲漏 → 封裝熱點 → 光纖鏈路',
  },
  {
    id: 'diagnosis', title: '診斷特訓', label: '工程挑戰',
    description: '資源緊縮，從工作站故障開始，考驗診斷與投資。',
    start: { money: 1250, flops: 38, cooling: 46, temperature: 40, progress: 4, rubins: 12, levels: [1, 1, 1, 1] },
    goalId: 'diagnostics', eventOrder: [2, 6, 1, 5, 0, 4, 3, 7],
    sequenceLabel: '記憶體校驗 → 供電瞬降 → CUDA 分歧',
  },
];

export const getScenario = (id) => SCENARIOS.find((scenario) => scenario.id === id) ?? SCENARIOS[0];
export const incidentIndexAt = (scenarioId, eventNumber) => {
  const order = getScenario(scenarioId).eventOrder;
  const index = Math.max(0, Math.floor(Number(eventNumber) || 0));
  return order[index % order.length];
};
