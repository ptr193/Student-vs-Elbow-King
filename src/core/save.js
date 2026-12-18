import names from '../data/names.json';

const META_KEY = 'dazhan_meta_v2';
const SETTINGS_KEY = 'dazhan_settings_v2';

export function defaultSettings() {
  return { bgmVolume: 0.6, sfxVolume: 0.8, shake: true, particles: 'full', joystickSize: 1.0, lang: 'zh' };
}

export function defaultMeta() {
  return {
    gen: 1,
    deaths: 0,
    // 第一任起义军：男性，没有名字（只显示"起义军"）
    rebel: { name: '起义军', gender: '男' },
    succession: null,       // 上一任留下的装备快照
    threeDefeat: 0,         // 肘击王连续失败次数
    faith: false,           // 是否获得"信念"
    codex: { enemies: {}, bosses: {}, npcs: {} },
    seen: { items: [], skills: [], bullets: [] },
    cleared: false,
    bestRooms: 0,
    bestTimeMs: null,      // 最佳通关时间
    totalPoems: 0,         // 累计背诵诗句
    clearedRuns: 0,        // 通关次数
    // v1.5
    achievements: {},      // 已解锁成就
    records: { speedruns: [], minDeaths: null, allCyclesTimeMs: null, bossKills: {} },
    // v2.0 周目系统
    cycle: 1,              // 当前周目 1-8
    maxCycle: 1,           // 已解锁最高周目
    cycleCleared: [],      // 已通关周目
    completed: false,      // 八周目完结标记
    cycleRun: null,        // 周目 2-8 死亡后的存档点快照
    allCyclesStartMs: null,// 全周目速通计时起点
    weapon: 'pistol',      // 上次选择的武器
    lang: 'zh',            // 界面语言 zh / en
  };
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const data = JSON.parse(raw);
    return { ...fallback, ...data };
  } catch (e) {
    return fallback;
  }
}

export function loadMeta() {
  const meta = read(META_KEY, defaultMeta());
  if (!meta.codex) meta.codex = { enemies: {}, bosses: {}, npcs: {} };
  if (!meta.codex.enemies) meta.codex.enemies = {};
  if (!meta.codex.bosses) meta.codex.bosses = {};
  if (!meta.codex.npcs) meta.codex.npcs = {};
  if (!meta.seen) meta.seen = { items: [], skills: [], bullets: [] };
  if (!meta.rebel) meta.rebel = { name: '起义军', gender: '男' };
  if (!meta.achievements) meta.achievements = {};
  if (!meta.records) meta.records = { speedruns: [], minDeaths: null, allCyclesTimeMs: null, bossKills: {} };
  if (!meta.records.speedruns) meta.records.speedruns = [];
  if (!meta.records.bossKills) meta.records.bossKills = {};
  if (!Array.isArray(meta.cycleCleared)) meta.cycleCleared = [];
  if (!meta.cycle) meta.cycle = 1;
  if (!meta.maxCycle) meta.maxCycle = Math.max(1, meta.cycle || 1);
  return meta;
}

export function saveMeta(meta) {
  try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (e) {}
}

export function resetMeta() {
  try { localStorage.removeItem(META_KEY); } catch (e) {}
}

export function loadSettings() {
  const s = read(SETTINGS_KEY, defaultSettings());
  if (!s.lang) s.lang = 'zh';
  return s;
}

export function saveSettings(s) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (e) {}
}

// 第一任起义军没有名字，从第二任开始才从名字池随机
export function rollNextRebel(gen) {
  if (gen <= 1) return { name: '起义军', gender: '男' };
  const gender = Math.random() < 0.5 ? '男' : '女';
  const pool = gender === '男' ? names.male : names.female;
  return { name: pool[Math.floor(Math.random() * pool.length)], gender };
}

export function rebelDisplay(meta) {
  const cycle = meta.cycle || 1;
  if (cycle > 1) return `第 ${cycle} 周目 · 起义军（男）`;
  const r = meta.rebel || { name: '起义军', gender: '男' };
  if (meta.gen <= 1) return `第 1 任起义军（${r.gender}）`;
  return `第 ${meta.gen} 任起义军：${r.name}（${r.gender}）`;
}

export function formatTime(ms) {
  const sec = Math.floor((ms || 0) / 1000);
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
