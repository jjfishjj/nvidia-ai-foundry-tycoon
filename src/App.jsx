import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { SCENARIOS, getScenario, incidentIndexAt } from './scenarios.js';
import GreenInferencePanel from './GreenInferencePanel.jsx';
const FactoryView = lazy(() => import('./FactoryView.jsx'));
const preloadFactoryView = () => import('./FactoryView.jsx').catch(() => null);
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Atom, BookOpen, Box, Check,
  ChevronRight, CircleDollarSign, Cpu, Download, Fan, Gauge, HardDrive, Layers3,
  MemoryStick, Pause, Play, Radio, RotateCcw, Server, Settings2, ShieldCheck,
  Sparkles, Thermometer, TrendingUp, Trophy, Upload, Waves, Zap,
} from 'lucide-react';

const STATIONS = [
  { id: 0, title: '晶圓製造與先進封裝', short: '晶圓封裝', code: 'VR-01', architecture: 'Vera Rubin 架構', stack: 'Vera CPU · Rubin GPU · HBM4', icon: Cpu, accent: '#8cf226', tag: '晶片鑄造', baseFlow: 'Rubin 基礎算力單元', alert: '等待晶圓批次', effect: '每級提高 Rubin 產出' },
  { id: 1, title: '底層核心與軟體鍛造', short: 'CUDA 鍛造', code: 'CUDA-X', architecture: 'CUDA-X · TensorRT', stack: 'CUDA 核心 · TensorRT-LLM', icon: Layers3, accent: '#6fffb2', tag: '軟體堆疊', baseFlow: '核心最佳化引擎', alert: '編譯 CUDA 核心中…', effect: '每級提高算力與訓練速度' },
  { id: 2, title: '邊緣運算工作站實驗室', short: 'RTX Spark', code: 'SPARK-03', architecture: 'Project DIGITS / RTX Spark', stack: 'GB10 · Grace Blackwell', icon: Box, accent: '#f5c46b', tag: '全球出貨', baseFlow: 'AI 開發者工作站', alert: '組裝 RTX Spark 中…', effect: '每級增加出貨營收' },
  { id: 3, title: '大型 AI 模型訓練叢集', short: 'AI 訓練叢集', code: 'DGX-POD', architecture: 'Nemotron · Cosmos', stack: 'DGX SuperPOD · 液冷', icon: Server, accent: '#63dbff', tag: '模型訓練', baseFlow: 'Nemotron 模型訓練', alert: '訓練 Nemotron 模型中…', effect: '每級改善散熱與訓練速度' },
];
const INCIDENTS = [
  { title: 'HBM4 記憶體頻寬瓶頸', station: 0, detail: '封裝測試偵測到高頻寬記憶體佇列飽和，Rubin 晶片的有效吞吐量下降。', options: ['提高核心電壓並鎖定最高時脈', '調整 HBM4 記憶體排程與封裝路徑', '暫停 CUDA 編譯並重啟工作站'], correct: 1, rationale: '瓶頸出在 HBM4 佇列與封裝資料路徑；重新排程可減少記憶體存取衝突，恢復 Rubin 吞吐量。提高電壓只會增加熱負載，重啟 CUDA 工作站則沒有處理記憶體瓶頸。' },
  { title: 'CUDA Kernel Warp 分歧', station: 1, detail: 'Warp 分支路徑不一致，部分運算單元閒置，TensorRT 推論延遲升高。', options: ['重排 Warp 分支並套用 Kernel Fusion', '增加伺服器風扇轉速至最大', '將模型權重複製到 CPU 記憶體'], correct: 0, rationale: '同一 Warp 的分支路徑不一致會讓運算序列化、核心閒置；重排分支並融合 Kernel 能改善平行執行。風扇與 CPU 複製都不會修正 CUDA 排程。' },
  { title: 'GB10 記憶體校驗重試', station: 2, detail: 'RTX Spark 的共享記憶體發生校驗重試，開發者工作站組裝與出貨節拍下降。', options: ['停用錯誤校驗以強制出貨', '重新訓練 Nemotron 模型權重', '降載記憶體通道並重新執行校驗'], correct: 2, rationale: '校驗重試代表記憶體通道需要穩定性檢查；降低通道負載後重跑校驗，才能在維持資料完整性的前提下恢復出貨。停用校驗會把風險帶到客戶端。' },
  { title: '液冷管線微幅滲漏', station: 3, detail: 'SuperPOD 支路壓差異常，冷卻液流量略低於安全工作區間。', options: ['將訓練叢集切換至純風冷', '提高模型批次大小以減少熱量', '隔離支路並重新導向冷卻液迴路'], correct: 2, rationale: '壓差異常指向單一冷卻支路；隔離該支路並重新導流，才能控制滲漏並恢復安全流量。切換風冷或調整批次大小都無法修復管線。' },
  { title: 'HBM4 封裝熱點偏移', station: 0, detail: '晶圓測試顯示堆疊熱點集中於邊緣晶粒，封裝良率與 Rubin 單元供應受影響。', options: ['重校微凸塊位置並均衡熱傳路徑', '加快 CUDA Kernel 編譯排程', '取消晶圓瑕疵抽樣檢查'], correct: 0, rationale: '熱點集中在邊緣晶粒，應校正微凸塊對位並均衡熱傳，降低局部熱阻以保住封裝良率。CUDA 編譯無關封裝，取消抽樣只會掩蓋瑕疵。' },
  { title: 'TensorRT 工作佇列阻塞', station: 1, detail: '推論佇列遭遇記憶體配置等待，CUDA 核心使用率出現鋸齒狀波動。', options: ['提高 GPU 核心電壓', '重整張量記憶體池並合併小批次', '關閉所有錯誤紀錄'], correct: 1, rationale: '等待發生在張量記憶體配置；重整記憶體池並合併小批次可減少配置次數，讓推論工作佇列連續執行。提高電壓或關閉紀錄都不會解除配置等待。' },
  { title: 'RTX Spark 供電瞬降', station: 2, detail: '電源模組偵測到瞬間壓降，若持續出貨可能導致開發者工作站不穩定。', options: ['提高風扇轉速取代供電檢修', '以超頻補回瞬間算力', '隔離供電模組並平衡負載'], correct: 2, rationale: '瞬間壓降是供電模組與負載分配問題；隔離故障模組並平衡供電，才能避免工作站在出貨後不穩。加風扇或超頻只會迴避根因、增加負載。' },
  { title: 'SuperPOD 光纖鏈路抖動', station: 3, detail: '訓練叢集節點間延遲飄移，跨節點梯度同步與模型訓練效率下降。', options: ['提高單機批次大小並忽略同步', '重新校準光纖收發器並檢查交換器路徑', '切斷備援節點的網路連線'], correct: 1, rationale: '節點間延遲飄移代表光纖收發器或交換器路徑需要校準；檢查整條鏈路可恢復穩定的梯度同步。忽略同步或切斷備援節點會犧牲訓練一致性與可用性。' },
];
const GOALS = [
  { id: 'speed', title: '極速交付', description: '在 4 分鐘內完成訓練', short: '限時 04:00', reward: 500, target: 240 },
  { id: 'cool', title: '低溫精工', description: '全程最高溫維持在 75°C 以下', short: '最高 75°C', reward: 500, target: 75 },
  { id: 'diagnostics', title: '診斷專家', description: '答對 5 起故障且不曾誤判', short: '答對 5 起、零誤判', reward: 600, target: 5 },
];
const WISDOM_MILESTONES = [25, 50, 75, 100];
const RESEARCH = [
  { id: 'waferYield', title: 'HBM4 智慧排程', station: '晶圓封裝', icon: Cpu, costs: [1, 2, 3], requires: [], effect: (rank) => `Rubin 產出 +${rank * 18}%` },
  { id: 'kernelFusion', title: 'CUDA Kernel Fusion', station: 'CUDA 鍛造', icon: Layers3, costs: [1, 2, 3], requires: [{ id: 'waferYield', rank: 1 }], effect: (rank) => `Nemotron 訓練速度 +${rank * 14}%` },
  { id: 'sparkLogistics', title: 'Spark 智慧物流', station: 'RTX Spark', icon: Box, costs: [1, 2, 3], requires: [{ id: 'waferYield', rank: 1 }], effect: (rank) => `每秒出貨營收 +${rank * 15}%` },
  { id: 'liquidLoop', title: '液冷閉環控制', station: 'AI 訓練叢集', icon: Waves, costs: [2, 3, 4], requires: [{ id: 'kernelFusion', rank: 1 }, { id: 'sparkLogistics', rank: 1 }], effect: (rank) => `超頻升溫速率 −${(rank * 0.32).toFixed(2)}°C/秒` },
];
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const moneyText = (n) => Math.floor(n).toLocaleString('en-US');
const rankOf = (ranks, id) => Math.max(0, Number(ranks?.[id]) || 0);
const SAVE_KEY = 'nvidia-ai-foundry-tycoon-save-v1';

function normalizeSavedGame(saved) {
  if (!saved || ![1, 2, 3, 4].includes(saved.version)) return null;
  const numberOr = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;
  const progress = clamp(numberOr(saved.progress, 12), 0, 100);
  const levels = Array.isArray(saved.levels) && saved.levels.length === 4
    ? saved.levels.map((value) => Math.max(1, Math.floor(numberOr(value, 1))))
    : [1, 1, 1, 1];
  const wisdomRanks = Object.fromEntries(RESEARCH.map((node) => [node.id, clamp(Math.floor(numberOr(saved.wisdomRanks?.[node.id], 0)), 0, node.costs.length)]));
  const legacySave = saved.version < 3;
  const wisdomMilestones = legacySave ? WISDOM_MILESTONES.filter((milestone) => progress >= milestone) : Array.isArray(saved.wisdomMilestones)
    ? [...new Set(saved.wisdomMilestones.map(Number).filter((value) => WISDOM_MILESTONES.includes(value)))]
    : [];
  const event = saved.event && Number.isInteger(saved.event.station) && saved.event.station >= 0 && saved.event.station < STATIONS.length
    ? saved.event
    : null;
  return {
    started: Boolean(saved.started),
    money: Math.max(0, numberOr(saved.money, 1840)),
    flops: Math.max(0, numberOr(saved.flops, 42.8)),
    cooling: Math.max(0, numberOr(saved.cooling, 46)),
    temperature: clamp(numberOr(saved.temperature, 41.8), 35, 108),
    progress,
    rubins: Math.max(0, numberOr(saved.rubins, 18)),
    levels,
    wisdomPoints: legacySave ? wisdomMilestones.length + Math.max(0, Math.floor(numberOr(saved.diagnosesSolved, 0))) : Math.max(0, Math.floor(numberOr(saved.wisdomPoints, 0))),
    wisdomRanks,
    wisdomMilestones,
    overclock: Boolean(saved.overclock),
    elapsed: Math.max(0, Math.floor(numberOr(saved.elapsed, 0))),
    event,
    scenarioId: getScenario(saved.scenarioId).id,
    incidentCursor: saved.version >= 4 ? Math.max(0, Math.floor(numberOr(saved.incidentCursor, 0))) : Math.floor(Math.max(0, numberOr(saved.elapsed, 0)) / 24),
    goalId: ['speed', 'cool', 'diagnostics'].includes(saved.goalId) ? saved.goalId : 'speed',
    maxTemperature: clamp(numberOr(saved.maxTemperature, numberOr(saved.temperature, 41.8)), 35, 108),
    diagnosesSolved: Math.max(0, Math.floor(numberOr(saved.diagnosesSolved, 0))),
    diagnosesMistakes: Math.max(0, Math.floor(numberOr(saved.diagnosesMistakes, 0))),
    finished: Boolean(saved.finished) && progress >= 100,
  };
}

function readSavedGame() {
  try {
    return normalizeSavedGame(JSON.parse(window.localStorage.getItem(SAVE_KEY)));
  } catch {
    return null;
  }
}

function App() {
  const [initialSave] = useState(readSavedGame);
  const [started, setStarted] = useState(() => initialSave?.started ?? false);
  const [money, setMoney] = useState(() => initialSave?.money ?? 1840);
  const [flops, setFlops] = useState(() => initialSave?.flops ?? 42.8);
  const [cooling, setCooling] = useState(() => initialSave?.cooling ?? 46);
  const [temperature, setTemperature] = useState(() => initialSave?.temperature ?? 41.8);
  const [progress, setProgress] = useState(() => initialSave?.progress ?? 12);
  const [rubins, setRubins] = useState(() => initialSave?.rubins ?? 18);
  const [levels, setLevels] = useState(() => initialSave?.levels ?? [1, 1, 1, 1]);
  const [wisdomPoints, setWisdomPoints] = useState(() => initialSave?.wisdomPoints ?? 0);
  const [wisdomRanks, setWisdomRanks] = useState(() => initialSave?.wisdomRanks ?? {});
  const [wisdomMilestones, setWisdomMilestones] = useState(() => initialSave?.wisdomMilestones ?? []);
  const [researchOpen, setResearchOpen] = useState(false);
  const [greenInferenceOpen, setGreenInferenceOpen] = useState(false);
  const [overclock, setOverclock] = useState(() => initialSave?.overclock ?? false);
  const [selected, setSelected] = useState(null);
  const [event, setEvent] = useState(() => initialSave?.event ?? null);
  const [diagnosticOpen, setDiagnosticOpen] = useState(false);
  const [diagnosticMsg, setDiagnosticMsg] = useState('');
  const [diagnosticChoice, setDiagnosticChoice] = useState(null);
  const [toast, setToast] = useState('');
  const [elapsed, setElapsed] = useState(() => initialSave?.elapsed ?? 0);
  const [paused, setPaused] = useState(() => Boolean(initialSave?.started));
  const [finished, setFinished] = useState(() => Boolean(initialSave?.finished));
  const [goalId, setGoalId] = useState(() => initialSave?.goalId ?? 'speed');
  const [scenarioId, setScenarioId] = useState(() => initialSave?.scenarioId ?? 'classic');
  const [incidentCursor, setIncidentCursor] = useState(() => initialSave?.incidentCursor ?? 0);
  const [maxTemperature, setMaxTemperature] = useState(() => initialSave?.maxTemperature ?? initialSave?.temperature ?? 41.8);
  const [diagnosesSolved, setDiagnosesSolved] = useState(() => initialSave?.diagnosesSolved ?? 0);
  const [diagnosesMistakes, setDiagnosesMistakes] = useState(() => initialSave?.diagnosesMistakes ?? 0);
  const [victoryOpen, setVictoryOpen] = useState(() => Boolean(initialSave?.finished));
  const tickRef = useRef(initialSave?.elapsed ?? 0);
  const progressRef = useRef(initialSave?.progress ?? 12);
  const wisdomMilestonesRef = useRef(initialSave?.wisdomMilestones ?? []);
  const tempRef = useRef(initialSave?.temperature ?? 41.8);
  const rubinRef = useRef(initialSave?.rubins ?? 18);
  const eventRef = useRef(initialSave?.event ?? null);
  const incidentCursorRef = useRef(initialSave?.incidentCursor ?? 0);
  const maxTemperatureRef = useRef(initialSave?.maxTemperature ?? initialSave?.temperature ?? 41.8);
  const finishAwardedRef = useRef(Boolean(initialSave?.finished));
  const toastTimer = useRef();
  const saveImportRef = useRef(null);
  const panelId = selected ?? 0;
  const activeStation = STATIONS[panelId];
  const activeGoal = GOALS.find((goal) => goal.id === goalId) ?? GOALS[0];
  const activeScenario = getScenario(scenarioId);
  const goalMet = activeGoal.id === 'speed' ? elapsed <= activeGoal.target : activeGoal.id === 'cool' ? maxTemperature <= activeGoal.target : diagnosesSolved >= activeGoal.target && diagnosesMistakes === 0;
  const goalStatus = finished ? (goalMet ? '已達成' : '未達成') : activeGoal.id === 'speed' ? `剩餘 ${Math.max(0, activeGoal.target - elapsed)} 秒` : activeGoal.id === 'cool' ? `峰值 ${maxTemperature.toFixed(0)}°C / ${activeGoal.target}°C` : `診斷 ${diagnosesSolved}/${activeGoal.target} · 誤判 ${diagnosesMistakes}`;
  const efficiency = temperature >= 98 ? 52 : temperature >= 90 ? 78 : event?.station === panelId ? 61 : 100;
  const upgradeCost = (id) => Math.round([330, 420, 390, 460][id] * Math.pow(1.48, levels[id] - 1));
  const status = [
    event?.station === 0 ? 'HBM4 封裝警報' : 'HBM4 多晶片封裝中…',
    event?.station === 1 ? 'CUDA 核心待除錯' : '編譯 CUDA 核心中…',
    event?.station === 2 ? 'Spark 供電待檢修' : '組裝 RTX Spark 中…',
    event?.station === 3 ? '訓練叢集警報' : '正在訓練 Nemotron 模型',
  ];

  const showToast = (message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2600);
  };

  useEffect(() => {
    if (!started || paused || finished) return undefined;
    const timer = window.setInterval(() => {
      const next = tickRef.current + 1;
      tickRef.current = next;
      setElapsed(next);
      const incident = eventRef.current;
      const currentTemp = tempRef.current;
      const heatPenalty = currentTemp >= 98 ? 0.52 : currentTemp >= 90 ? 0.78 : incident ? 0.76 : 1;
      const boost = overclock ? 2 : 1;
      setMoney((v) => v + (7 + levels[2] * 4.8 + (levels[2] - 1) * 2.4) * boost * heatPenalty * (1 + rankOf(wisdomRanks, 'sparkLogistics') * 0.15));
      setFlops((v) => v + (0.42 + levels[1] * 0.33 + (levels[1] - 1) * 0.18 + levels[3] * 0.22) * boost * heatPenalty);
      setCooling(34 + levels.reduce((sum, n) => sum + n * 3, 0) + Math.max(0, levels[3] - 1) * 4 + (overclock ? 23 : 0));
      setRubins((v) => {
        const produced = (0.68 + Math.max(0, levels[0] - 1) * 0.28) * boost * heatPenalty * (1 + rankOf(wisdomRanks, 'waferYield') * 0.18);
        const consumed = v > 0.1 ? 0.31 * levels[3] * heatPenalty : 0;
        const nextRubins = Math.max(0, v + produced - consumed);
        rubinRef.current = nextRubins;
        return nextRubins;
      });
      const trainingRate = (rubinRef.current > 0.2 ? 0.29 + Math.max(0, levels[1] - 1) * 0.035 + Math.max(0, levels[3] - 1) * 0.045 : 0.08) * (1 + rankOf(wisdomRanks, 'kernelFusion') * 0.14);
      const previousProgress = progressRef.current;
      const nextProgress = Math.min(100, previousProgress + trainingRate * boost * heatPenalty);
      progressRef.current = nextProgress;
      setProgress(nextProgress);
      const newlyEarnedMilestones = WISDOM_MILESTONES.filter((milestone) => previousProgress < milestone && nextProgress >= milestone && !wisdomMilestonesRef.current.includes(milestone));
      if (newlyEarnedMilestones.length) {
        const nextMilestones = [...wisdomMilestonesRef.current, ...newlyEarnedMilestones];
        wisdomMilestonesRef.current = nextMilestones;
        setWisdomMilestones(nextMilestones);
        setWisdomPoints((value) => value + newlyEarnedMilestones.length);
        showToast(`訓練里程碑達成 · 獲得 ${newlyEarnedMilestones.length} 點 AI 智慧`);
      }
      const coolingLevels = Math.max(0, levels[3] - 1);
      const coolingResearch = rankOf(wisdomRanks, 'liquidLoop');
      const temperatureChange = overclock ? 1.45 - coolingLevels * 0.24 - coolingResearch * 0.32 : -0.32 - coolingLevels * 0.08 - coolingResearch * 0.06;
      const nextTemp = clamp(currentTemp + temperatureChange + (incident ? 0.1 : 0), 35, 108);
      tempRef.current = nextTemp;
      maxTemperatureRef.current = Math.max(maxTemperatureRef.current, nextTemp);
      setTemperature(nextTemp);
      setMaxTemperature(maxTemperatureRef.current);
      if (next >= 18 && next % 24 === 0 && !eventRef.current) {
        const incidentEvent = INCIDENTS[incidentIndexAt(scenarioId, incidentCursorRef.current)];
        incidentCursorRef.current += 1;
        setIncidentCursor(incidentCursorRef.current);
        const newEvent = { ...incidentEvent, id: `${next}-${incidentEvent.station}`, issuedAt: next };
        eventRef.current = newEvent;
        setEvent(newEvent);
        setSelected(newEvent.station);
        setDiagnosticMsg('');
        setDiagnosticChoice(null);
        setDiagnosticOpen(true);
        showToast(`工程警報：${incidentEvent.title}`);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [started, paused, finished, overclock, levels, wisdomRanks, scenarioId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify({
        version: 4, started, money, flops, cooling, temperature, progress, rubins,
        levels, wisdomPoints, wisdomRanks, wisdomMilestones, overclock, elapsed, event, finished, goalId, maxTemperature, diagnosesSolved, diagnosesMistakes, scenarioId, incidentCursor,
      }));
    } catch {
      // Storage may be unavailable in private or restricted browsing modes.
    }
  }, [started, money, flops, cooling, temperature, progress, rubins, levels, wisdomPoints, wisdomRanks, wisdomMilestones, overclock, elapsed, event, finished, goalId, maxTemperature, diagnosesSolved, diagnosesMistakes, scenarioId, incidentCursor]);

  useEffect(() => {
    if (progress < 100 || finished || finishAwardedRef.current) return;
    finishAwardedRef.current = true;
    setFinished(true);
    setVictoryOpen(true);
    setPaused(true);
    setOverclock(false);
    setMoney((value) => value + 1200 + (goalMet ? activeGoal.reward : 0));
    showToast(goalMet ? `Nemotron 訓練完成 · 獲得 $1,200 與 $${activeGoal.reward} 目標獎勵` : 'Nemotron 訓練完成 · 獲得 $1,200 完成獎勵');
  }, [progress, finished, goalMet, activeGoal]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const selectStation = (id) => {
    setSelected(id);
    if (eventRef.current?.station === id) {
      setDiagnosticOpen(true);
      setDiagnosticMsg('警報中的機台受到產能限制；請依照故障成因完成診斷。');
      setDiagnosticChoice(null);
    }
  };

  const upgrade = (id) => {
    const cost = upgradeCost(id);
    if (money < cost) {
      showToast(`資金不足：升級需要 $${moneyText(cost)}`);
      return;
    }
    setMoney((v) => v - cost);
    setLevels((v) => v.map((n, i) => i === id ? n + 1 : n));
    showToast(`${STATIONS[id].short} 已升級至等級 ${levels[id] + 1}`);
  };

  const researchUpgrade = (id) => {
    const node = RESEARCH.find((item) => item.id === id);
    if (!node) return;
    const rank = rankOf(wisdomRanks, id);
    if (rank >= node.costs.length) {
      showToast(`${node.title} 已達最高研究等級`);
      return;
    }
    const missing = node.requires.find((requirement) => rankOf(wisdomRanks, requirement.id) < requirement.rank);
    if (missing) {
      showToast(`研究前置條件尚未完成：${RESEARCH.find((item) => item.id === missing.id)?.title}`);
      return;
    }
    const cost = node.costs[rank];
    if (wisdomPoints < cost) {
      showToast(`AI 智慧不足：研究需要 ${cost} 點`);
      return;
    }
    setWisdomPoints((value) => value - cost);
    setWisdomRanks((value) => ({ ...value, [id]: rank + 1 }));
    showToast(`${node.title} 研究完成 · ${node.effect(rank + 1)}`);
  };

  const solveIncident = (optionIndex) => {
    if (!event) return;
    setDiagnosticChoice(optionIndex);
    if (optionIndex === event.correct) {
      setDiagnosticMsg('診斷正確：產線已恢復 100% 吞吐量。');
      setDiagnosesSolved((value) => value + 1);
      eventRef.current = null;
      setEvent(null);
      setMoney((v) => v + 240);
      setWisdomPoints((value) => value + 1);
      showToast('工程修復完成 · 獲得 $240 與 1 點 AI 智慧');
      window.setTimeout(() => setDiagnosticOpen(false), 1100);
    } else {
      setDiagnosticMsg('方案不符。檢查警報的物理成因，再選擇對應的工程修復方式。');
      setDiagnosesMistakes((value) => value + 1);
    }
  };

  const resetGame = () => {
    if (started && !finished && !window.confirm('重新挑戰會清除目前這一局的進度與研究。建議先匯出備份；確定要重新開始嗎？')) return;
    setStarted(false); setMoney(1840); setFlops(42.8); setCooling(46); setTemperature(41.8); setMaxTemperature(41.8); maxTemperatureRef.current = 41.8;
    setProgress(12); progressRef.current = 12; setRubins(18); rubinRef.current = 18; tempRef.current = 41.8; setLevels([1, 1, 1, 1]); setWisdomPoints(0); setWisdomRanks(Object.fromEntries(RESEARCH.map((node) => [node.id, 0]))); setWisdomMilestones([]); wisdomMilestonesRef.current = []; setResearchOpen(false); setDiagnosesSolved(0); setDiagnosesMistakes(0); finishAwardedRef.current = false;
    setOverclock(false); setElapsed(0); tickRef.current = 0; eventRef.current = null; setEvent(null); incidentCursorRef.current = 0; setIncidentCursor(0);
    setDiagnosticOpen(false); setDiagnosticMsg(''); setDiagnosticChoice(null); setPaused(false); setSelected(null);
    setFinished(false); setVictoryOpen(false); setToast('');
  };

  const chooseScenario = (id) => {
    const scenario = getScenario(id);
    setScenarioId(scenario.id);
    setGoalId(scenario.goalId);
  };

  const launchScenario = () => {
    const start = activeScenario.start;
    setMoney(start.money); setFlops(start.flops); setCooling(start.cooling);
    setTemperature(start.temperature); tempRef.current = start.temperature;
    setMaxTemperature(start.temperature); maxTemperatureRef.current = start.temperature;
    setProgress(start.progress); progressRef.current = start.progress;
    setRubins(start.rubins); rubinRef.current = start.rubins;
    setLevels([...start.levels]); setWisdomPoints(0); setWisdomRanks({});
    setWisdomMilestones([]); wisdomMilestonesRef.current = [];
    setElapsed(0); tickRef.current = 0; setEvent(null); eventRef.current = null;
    setIncidentCursor(0); incidentCursorRef.current = 0;
    setDiagnosesSolved(0); setDiagnosesMistakes(0); finishAwardedRef.current = false;
    setOverclock(false); setFinished(false); setVictoryOpen(false); setSelected(null);
    setDiagnosticOpen(false); setDiagnosticMsg(''); setDiagnosticChoice(null); setResearchOpen(false);
    setStarted(true); setPaused(false);
    showToast(`${activeScenario.title}已啟動 · 產線開始運轉`);
  };

  const exportSave = () => {
    try {
      const saved = window.localStorage.getItem(SAVE_KEY);
      if (!saved) {
        showToast('目前沒有可匯出的遊戲進度');
        return;
      }
      const backup = {
        format: 'nvidia-ai-foundry-tycoon-save',
        formatVersion: 1,
        exportedAt: new Date().toISOString(),
        save: JSON.parse(saved),
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `nvidia-ai-foundry-tycoon-save-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('遊戲進度已匯出為備份檔');
    } catch {
      showToast('匯出失敗，請確認瀏覽器允許下載檔案');
    }
  };

  const importSave = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) {
        showToast('備份檔超過 1 MB，無法匯入');
        return;
      }
      const payload = JSON.parse(await file.text());
      const candidate = payload?.format === 'nvidia-ai-foundry-tycoon-save' && payload.formatVersion === 1
        ? payload.save
        : payload;
      const normalized = normalizeSavedGame(candidate);
      if (!normalized) {
        showToast('這不是有效的工廠進度備份檔');
        return;
      }
      if (!window.confirm('匯入會取代此裝置目前的遊戲進度，並重新載入遊戲。確定要繼續嗎？')) return;
      window.localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 4, ...normalized }));
      window.location.reload();
    } catch {
      showToast('無法讀取備份檔，請選擇有效的 JSON 進度檔');
    } finally {
      input.value = '';
    }
  };

  const modelStatus = finished ? 'Nemotron 已完成訓練' : rubins > 0 ? '模型訓練進行中' : '等待 Rubin 算力';

  return (
    <main className="app-shell relative h-screen w-screen overflow-hidden bg-[#090c0e] text-white">
      <div className="canvas-wrap">
        {started ? <Suspense fallback={<div className="scene-loading"><span className="live-dot" />正在載入 3D 廠區…</div>}><FactoryView stations={STATIONS} levels={levels} selected={selected} event={event} status={status} onSelect={selectStation} /></Suspense> : <div className="factory-blueprint"><span>AI FOUNDRY</span><b>01</b></div>}
      </div>
      <div className="grain-overlay" />
      <div className="app-overlay">
        <header className="topbar flex items-center justify-between">
          <div className="brand-lockup">
            <div className="brand-mark"><img src="/nvidia-logo.png" alt="NVIDIA 標誌" /></div>
            <div><div className="brand-title">AI FOUNDRY <span>TYCOON</span></div><div className="brand-sub">NVIDIA AI 晶圓與算力工廠模擬器</div></div>
          </div>
          <div className="topbar-center"><span className="system-pill"><span className="live-dot" />工廠系統在線</span><span className="build-code">指揮中心 <b>／</b> 01 號廠區</span></div>
          <div className="topbar-actions">
            <button className="research-launch" onClick={() => setResearchOpen(true)} disabled={!started} aria-label={`開啟研究樹，擁有 ${wisdomPoints} 點 AI 智慧`}><Atom size={14} /><span>研究樹</span><b>{wisdomPoints}</b></button>
            <button className="green-benchmark-launch" onClick={() => setGreenInferenceOpen(true)} disabled={!started} aria-label="開啟綠色推論儀表板：歷史樣本，非即時 GPU 數據" title="Green Inference 歷史樣本（非即時 GPU 數據）"><Activity size={14} /><span>推論基準</span><b>樣本</b></button>
            <button className="icon-button" title="匯出遊戲進度" aria-label="匯出遊戲進度" onClick={exportSave}><Download size={15} /></button>
            <button className="icon-button" title="匯入遊戲進度" aria-label="匯入遊戲進度" onClick={() => saveImportRef.current?.click()}><Upload size={15} /></button>
            <input ref={saveImportRef} className="sr-only" type="file" accept=".json,application/json" aria-label="選擇工廠進度備份檔" onChange={importSave} />
            <button className="icon-button" title={finished ? '任務已完成' : paused ? '繼續模擬' : '暫停模擬'} onClick={() => started && !finished && setPaused((v) => !v)} disabled={!started || finished}><span className="sr-only">{finished ? '任務已完成' : paused ? '繼續模擬' : '暫停模擬'}</span>{paused || finished ? <Play size={16} /> : <Pause size={16} />}</button>
            <button className="icon-button" title="重新開始" onClick={resetGame}><span className="sr-only">重新開始</span><RotateCcw size={16} /></button>
            <div className="user-chip"><span>J</span><b>廠長</b></div>
          </div>
        </header>

        <section className="hud-row" aria-label="工廠即時指標">
          <div className="hud-card cash-card"><div className="hud-card-head"><span className="hud-icon"><CircleDollarSign size={16} /></span><span>資金營收</span><span className="hud-live">即時</span></div><div className="hud-value"><small>$</small>{moneyText(money)}</div><div className="hud-foot"><span className="positive"><ArrowUpRight size={12} /> +${((7 + levels[2] * 4.8 + (levels[2] - 1) * 2.4) * (overclock ? 2 : 1) * (1 + rankOf(wisdomRanks, 'sparkLogistics') * 0.15) * (temperature >= 98 ? 0.52 : temperature >= 90 ? 0.78 : event ? 0.76 : 1)).toFixed(1)}/秒</span><span>RTX Spark 出貨</span></div></div>
          <div className="hud-card"><div className="hud-card-head"><span className="hud-icon blue"><Atom size={16} /></span><span>總算力</span></div><div className="hud-value">{flops.toFixed(1)}<small> PFLOPS</small></div><div className="hud-foot"><span>{moneyText(rubins)} 個 Rubin 算力單元</span><span className="tiny-pulse" /></div></div>
          <div className="hud-card"><div className="hud-card-head"><span className="hud-icon cyan"><Waves size={16} /></span><span>冷卻負載</span></div><div className="hud-value">{cooling}<small> MW</small><span className={`temp-value ${temperature >= 86 ? 'warm' : ''}`}><Thermometer size={12} />{temperature.toFixed(1)}°C</span></div><div className="meter-track"><i style={{ width: `${clamp(cooling, 0, 100)}%` }} /></div><div className="hud-foot"><span>{temperature >= 90 ? '過熱降頻中' : '液冷系統穩定'}</span><span className={temperature >= 94 ? 'danger' : 'positive'}>{temperature >= 90 ? '警戒' : '正常'}</span></div></div>
          <div className="hud-card progress-card"><div className="hud-card-head"><span className="hud-icon purple"><Sparkles size={16} /></span><span>Nemotron 訓練</span><span className="hud-live">{modelStatus}</span></div><div className="progress-heading"><div className="hud-value">{progress.toFixed(1)}<small>%</small></div><span className="progress-goal">目標 100%</span></div><div className="meter-track model-meter"><i style={{ width: `${progress}%` }} /></div><div className="hud-foot"><span>加碼：{activeGoal.title}</span><span>{goalStatus}</span></div></div>
        </section>

        <div className="scene-status"><span className="scene-pip" />{activeScenario.title} <span className="scene-divider">/</span> 4 座工作站 <span className="scene-divider">/</span> {String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}<span className="scene-hint">拖曳旋轉 · 滾輪縮放 · 點擊機台聚焦</span></div>

        {event && <button className="incident-banner" onClick={() => { setSelected(event.station); setDiagnosticOpen(true); }}><span className="incident-icon"><AlertTriangle size={16} /></span><span><small>工程警報 · {STATIONS[event.station].short}</small><b>{event.title}</b></span><ChevronRight size={16} /></button>}

        <aside className={`inspector-panel ${selected === null ? 'panel-hidden' : ''}`}>
          <div className="panel-topline"><span>設備即時遙測</span><span className="telemetry-tag"><Radio size={11} />即時串流</span></div>
          <div className="inspector-title-row"><div className="inspector-symbol" style={{ color: activeStation.accent }}><activeStation.icon size={20} /></div><div><h2>{activeStation.short}</h2><p>{activeStation.architecture}</p></div><button className="expand-button" title="關閉檢視" onClick={() => setSelected(null)}><ArrowDownRight size={14} /></button></div>
          <div className="station-index"><span>工作站 0{activeStation.id + 1}</span><span className="station-online"><i />運作中</span><span className="level-badge">等級 {levels[panelId]}</span></div>
          <div className="inspector-telemetry">
            <div><span>即時吞吐量</span><b>{(11.2 + levels[panelId] * 4.6).toFixed(1)} <small>{panelId === 2 ? '台 / 分' : '單位 / 秒'}</small></b></div>
            <div><span>功耗 / 冷卻</span><b>{(8.4 + levels[panelId] * 3.2 + (overclock ? 4 : 0)).toFixed(1)} <small>MW</small></b></div>
            <div><span>產線效率</span><b className={efficiency < 100 ? 'danger' : ''}>{efficiency}<small>%</small></b></div>
          </div>
          <div className="stack-label"><span>軟體與硬體堆疊</span><Settings2 size={13} /></div>
          <div className="stack-chips">{activeStation.stack.split(' · ').map((item) => <span key={item}>{item}</span>)}</div>
          <div className="inspector-divider" />
          <div className="station-output"><div className="output-icon"><activeStation.icon size={15} /></div><div><span>目前產出</span><b>{activeStation.baseFlow}</b></div><span className="output-rate">×{(levels[panelId] * (overclock ? 2 : 1)).toFixed(1)}</span></div>
          <div className="station-energy"><span><Zap size={12} />能效倍率</span><div className="energy-stars">{[0, 1, 2, 3].map((i) => <i key={i} className={i < clamp(levels[panelId], 1, 4) ? 'on' : ''} />)}</div><b>{(1 + (levels[panelId] - 1) * 0.18).toFixed(2)}×</b></div>
          <button className="inspector-upgrade" disabled={finished} onClick={() => upgrade(panelId)}><span><TrendingUp size={15} />升級此工作站</span><b><CircleDollarSign size={13} />{moneyText(upgradeCost(panelId))}</b></button>
          <div className="camera-note"><span className="camera-dot" />升級效果：{activeStation.effect}</div>
        </aside>

        <section className="bottom-dock flex flex-col">
          <div className="dock-heading"><div><span className="dock-eyebrow">產線控制台</span><b>工作站升級</b></div><div className="dock-right"><span className="dock-hint">{started && !paused && !finished && <span className="live-dot" />}{finished ? '任務已完成' : !started ? '等待啟動' : paused ? '已暫停' : '自動生產中'}</span><button className={`overclock-switch ${overclock ? 'enabled' : ''}`} disabled={finished} onClick={() => { setOverclock((v) => !v); showToast(overclock ? '超頻模式關閉 · 溫度開始回落' : '超頻模式啟動 · 全場產能提升 2 倍'); }}><span className="switch-icon"><Zap size={14} /></span><span><b>超頻模式</b><small>{overclock ? '運行中 · 溫度上升' : '產能 ×2 · 注意散熱'}</small></span><i className="toggle-track"><em /></i></button></div></div>
          <div className="station-cards">
            {STATIONS.map((station) => {
              const Icon = station.icon;
              const cost = upgradeCost(station.id);
              return <article key={station.id} className={`dock-card ${selected === station.id ? 'selected' : ''} ${event?.station === station.id ? 'faulted' : ''}`} onClick={() => selectStation(station.id)}>
                <div className="dock-card-icon" style={{ color: station.accent }}><Icon size={16} /></div>
                <div className="dock-card-copy"><span>{station.code} <i>等級 {levels[station.id]}</i></span><b>{station.short}</b><small>{event?.station === station.id ? '等待工程診斷' : station.effect}</small></div>
                <button className="upgrade-button" disabled={finished} onClick={(e) => { e.stopPropagation(); upgrade(station.id); }} title={`升級 ${station.short}`}><span>升級</span><b>${moneyText(cost)}</b><ArrowUpRight size={12} /></button>
              </article>;
            })}
          </div>
        </section>

        <footer className="micro-footer"><span><ShieldCheck size={12} />模擬環境 · 安全協定啟用</span><span>工廠模擬 <i>v1.1.0</i></span></footer>
      </div>

      {!started && <div className="briefing-overlay">
        <div className="briefing-grid" />
        <div className="briefing-card">
          <div className="briefing-left">
            <div className="briefing-brand"><div className="briefing-logo"><img src="/nvidia-logo.png" alt="NVIDIA" /></div><span>AI 算力系統 <i>任務簡報</i></span></div>
            <div className="briefing-kicker"><span />新任廠長任務簡報 <b>／ 01 號廠區</b></div>
            <h1>建造你的<br /><em>AI 算力帝國</em></h1>
            <p className="briefing-desc">從 Vera Rubin 晶圓封裝出發，鍛造 CUDA 核心、出貨 AI 工作站，最後訓練下一代 Nemotron 模型。</p>
            <div className="mission-goal"><div className="goal-emblem"><Sparkles size={20} /></div><div><span>主要任務</span><b>累積 AI 智慧點數，完成 Nemotron 模型訓練</b></div><span className="goal-percent">100%</span></div>
            <section className="scenario-picker" aria-label="選擇任務情境">
              <div className="scenario-heading"><b>選擇任務情境</b><span>每次挑戰皆從所選情境重新開始</span></div>
              <div className="scenario-options" role="radiogroup" aria-label="任務情境">{SCENARIOS.map((scenario) => <button key={scenario.id} type="button" role="radio" aria-checked={scenarioId === scenario.id} className={`scenario-option ${scenarioId === scenario.id ? 'selected' : ''}`} onClick={() => chooseScenario(scenario.id)}><b>{scenario.title}</b><small>{scenario.label}</small></button>)}</div>
              <div className="scenario-details" aria-live="polite"><p>{activeScenario.description}</p><div><span>起始資金 <b>${moneyText(activeScenario.start.money)}</b></span><span>Rubin <b>{activeScenario.start.rubins}</b></span><span>溫度 <b>{activeScenario.start.temperature}°C</b></span><span>訓練 <b>{activeScenario.start.progress}%</b></span></div><small>故障順序：{activeScenario.sequenceLabel} ⋯</small></div>
            </section>
            <section className="optional-goals" aria-label="選擇可選目標"><div className="optional-goals-heading"><b>加碼目標</b><span>完成主線後另獲獎勵</span></div><div className="goal-options" role="radiogroup" aria-label="加碼目標">{GOALS.map((goal) => <button key={goal.id} type="button" role="radio" aria-checked={goalId === goal.id} className={`goal-option ${goalId === goal.id ? 'selected' : ''}`} onClick={() => setGoalId(goal.id)}><b>{goal.title}</b><small>{goal.description}</small><span>+$ {moneyText(goal.reward)}</span></button>)}</div></section>
            <div className="briefing-actions"><button className="launch-button" onPointerEnter={preloadFactoryView} onFocus={preloadFactoryView} onClick={launchScenario}><Play size={17} fill="currentColor" />啟動 AI 工廠<ChevronRight size={17} /></button><span>主線約 4–6 分鐘</span></div>
            <div className="briefing-foot"><span><ShieldCheck size={13} />本遊戲為互動式模擬體驗</span><span>無需註冊 · 進度自動儲存於此裝置</span></div>
          </div>
          <div className="briefing-right">
            <div className="briefing-readout"><span><i />系統藍圖</span><b>產線流程</b><small>4 個關鍵節點 · 循環生產</small></div>
            <div className="flow-list">
              {STATIONS.map((s, i) => {
                const Icon = s.icon;
                return <div className="flow-step" key={s.id}><div className="flow-icon" style={{ color: s.accent }}><Icon size={17} /></div><div><span>0{i + 1} / {s.tag}</span><b>{s.short}</b><small>{s.architecture}</small></div>{i < STATIONS.length - 1 && <div className="flow-arrow"><ChevronRight size={14} /></div>}</div>;
              })}
            </div>
            <div className="briefing-tip"><Zap size={14} /><span><b>策略提示</b>　訓練每達 25% 里程碑獲 1 點 AI 智慧，正確診斷也能獲點數；到研究樹投資產線升級，並善用超頻衝刺。</span></div>
            <div className="blueprint-corner">AI FOUNDRY <b>∞</b></div>
          </div>
        </div>
      </div>}

      {finished && victoryOpen && <div className="completion-scrim">
        <section className="completion-card" role="dialog" aria-modal="true" aria-labelledby="completion-title">
          <div className="completion-kicker"><span className="completion-kicker-dot" />任務完成 · {activeScenario.title}</div>
          <div className="completion-emblem"><Trophy size={27} /></div>
          <h2 id="completion-title">Nemotron 模型訓練完成</h2>
          <p>四座工作站已完成算力接力，AI 工廠達成主要任務。</p>
          <div className="completion-stats">
            <div><span>訓練進度</span><b>{progress.toFixed(1)}<small>%</small></b></div>
            <div><span>運作時間</span><b>{String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}</b></div>
            <div><span>工作站升級</span><b>{levels.reduce((total, level) => total + level - 1, 0)}<small> 次</small></b></div>
          </div>
          <div className="completion-reward"><Sparkles size={16} /><span>主線完成獎勵</span><b>+$1,200</b></div>
          <div className={`completion-objective ${goalMet ? 'achieved' : ''}`}><span>加碼目標：{activeGoal.title}</span><b>{goalMet ? `達成 · +$${moneyText(activeGoal.reward)}` : '未達成'}</b><small>{activeGoal.description} · 最高溫 {maxTemperature.toFixed(1)}°C · 正確診斷 {diagnosesSolved} 次 · 誤判 {diagnosesMistakes} 次</small></div>
          <div className="completion-actions">
            <button className="completion-replay" onClick={resetGame}><RotateCcw size={15} />選擇情境再挑戰</button>
            <button className="completion-close" onClick={() => setVictoryOpen(false)}>繼續檢視廠區<ChevronRight size={15} /></button>
          </div>
        </section>
      </div>}

      {event && diagnosticOpen && <div className="modal-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) setDiagnosticOpen(false); }}>
        <section className="diagnostic-modal" role="dialog" aria-modal="true" aria-labelledby="diagnostic-title">
          <div className="modal-alert-bar"><span><AlertTriangle size={14} />緊急工程警報</span><span>工作站 0{event.station + 1} / {STATIONS[event.station].short}</span></div>
          <div className="modal-heading"><div className="warning-orb"><AlertTriangle size={23} /></div><div><span>突發工程事件 · 快速診斷</span><h2 id="diagnostic-title">{event.title}</h2></div></div>
          <p className="incident-description">{event.detail}</p>
          <div className="diagnostic-instruction"><span>選擇正確的工程解決方案</span><small>診斷成功可恢復產線並獲得 $240；加碼目標會追蹤正確次數與誤判。</small></div>
          <div className="diagnostic-options">{event.options.map((option, i) => {
            const showAnswer = diagnosticMsg.startsWith('方案不符');
            const correctAnswer = showAnswer && i === event.correct;
            const chosenWrong = showAnswer && i === diagnosticChoice && i !== event.correct;
            return <button key={option} className={`diagnostic-option ${correctAnswer ? 'is-correct' : ''} ${chosenWrong ? 'is-wrong' : ''}`} aria-label={`${option}${correctAnswer ? '，正確方案' : chosenWrong ? '，目前選擇不正確' : ''}`} onClick={() => solveIncident(i)}><span className="option-num">0{i + 1}</span><span>{option}</span>{correctAnswer && <span className="diagnostic-answer-badge"><Check size={11} />正確方案</span>}{chosenWrong && <AlertTriangle size={13} aria-hidden="true" />}<ChevronRight size={16} /></button>;
          })}</div>
          {diagnosticMsg && <div className={`diagnostic-message ${diagnosticMsg.startsWith('診斷正確') ? 'success' : ''}`}><span>{diagnosticMsg.startsWith('診斷正確') ? <Check size={15} /> : <AlertTriangle size={15} />}</span>{diagnosticMsg}</div>}
          {diagnosticMsg.startsWith('方案不符') && <section className="diagnostic-explanation" aria-live="polite"><div className="diagnostic-explanation-title"><BookOpen size={14} />工程復盤 · 根因解析</div><p>{event.rationale}</p><small>閱讀線索後可再次選擇方案；每次誤判仍會計入加碼目標。</small></section>}
          <div className="modal-bottom"><span><Activity size={13} />故障機台效率受限 · {efficiency}%</span><button onClick={() => setDiagnosticOpen(false)}>稍後處理 <ChevronRight size={13} /></button></div>
        </section>
      </div>}

      {researchOpen && <div className="research-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) setResearchOpen(false); }}>
        <section className="research-modal" role="dialog" aria-modal="true" aria-labelledby="research-title">
          <header className="research-header">
            <div><span className="research-kicker"><Atom size={12} />AI WISDOM · 產線研究計畫</span><h2 id="research-title">AI 智慧研究樹</h2><p>把訓練與工程經驗轉成永久升級，研究效果會即時套用至本局產線。</p></div>
            <div className="research-balance"><b>{wisdomPoints}</b><span>可用 AI 智慧</span></div>
            <button className="research-close" onClick={() => setResearchOpen(false)} aria-label="關閉研究樹">×</button>
          </header>
          <div className="research-earning"><Sparkles size={14} /><span>每達成 25%、50%、75%、100% 訓練里程碑 +1 點；每次正確工程診斷 +1 點。</span><small>{finished ? '任務已完成' : paused ? '模擬已暫停' : '產線持續運轉中'}</small></div>
          <div className="research-tree-grid">
            {RESEARCH.map((node, index) => {
              const Icon = node.icon;
              const rank = rankOf(wisdomRanks, node.id);
              const maxed = rank >= node.costs.length;
              const cost = node.costs[Math.min(rank, node.costs.length - 1)];
              const unlocked = node.requires.every((requirement) => rankOf(wisdomRanks, requirement.id) >= requirement.rank);
              const prerequisites = node.requires.map((requirement) => `${RESEARCH.find((item) => item.id === requirement.id)?.title} ${requirement.rank} 級`).join('、');
              return <article key={node.id} className={`research-node ${rank > 0 ? 'researched' : ''} ${unlocked ? '' : 'locked'}`}>
                <div className="research-node-top"><span className="research-node-index">0{index + 1} / {node.station}</span><span className="research-level">{maxed ? 'MAX' : `等級 ${rank}/${node.costs.length}`}</span></div>
                <div className="research-node-title"><span className="research-node-icon"><Icon size={17} /></span><div><h3>{node.title}</h3><small>{rank ? `目前：${node.effect(rank)}` : `解鎖：${node.effect(1)}`}{rank > 0 && !maxed ? ` · 下級：${node.effect(rank + 1)}` : ''}</small></div></div>
                <p>{node.id === 'waferYield' ? '調整 HBM4 封裝佇列與良率模型，增加 Rubin 算力單元的穩定產出。' : node.id === 'kernelFusion' ? '融合 CUDA 運算核心與 TensorRT 工作佇列，加快 Nemotron 訓練進度。' : node.id === 'sparkLogistics' ? '以需求預測排程 RTX Spark 組裝線，提升每秒出貨營收。' : '讓液冷迴路依負載預測調節，降低超頻造成的升溫並加快日常散熱。'}</p>
                <div className="research-rank-track" aria-label={`已研究 ${rank} 級，共 ${node.costs.length} 級`}>{node.costs.map((_, step) => <i key={step} className={rank > step ? 'complete' : ''} />)}</div>
                <div className="research-prerequisite">{node.requires.length ? unlocked ? `前置完成：${prerequisites}` : `需先研究：${prerequisites}` : '起始研究 · 可直接解鎖'}</div>
                <button className="research-upgrade" disabled={!unlocked || maxed || wisdomPoints < cost} onClick={() => researchUpgrade(node.id)}>{maxed ? <><Check size={13} />已完全研發</> : !unlocked ? '前置研究未完成' : <><Sparkles size={13} />研發升級 · {cost} 點</>}</button>
              </article>;
            })}
          </div>
          <footer className="research-footer"><span><Check size={12} />研究進度會自動儲存，重新挑戰時會重新開始。</span><span>已完成 {Object.values(wisdomRanks).reduce((total, rank) => total + rank, 0)} 級研究</span></footer>
        </section>
      </div>}

      {greenInferenceOpen && <GreenInferencePanel onClose={() => setGreenInferenceOpen(false)} />}
      {toast && <div className="toast"><span><Check size={14} /></span>{toast}</div>}
    </main>
  );
}

export default App;
