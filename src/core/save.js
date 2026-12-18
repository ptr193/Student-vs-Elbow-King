import names from '../data/names.json';

const META_KEY = 'dazhan_meta_v2';
const SETTINGS_KEY = 'dazhan_settings_v2';

export function defaultSettings() {
  return { bgmVolume: 0.6, sfxVolume: 0.8, shake: true, particles: 'full', joystickSize: 1.0 };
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
  if (!meta.seen) meta.seen = { items: [], skills: [], bullets: [] };
  if (!meta.rebel) meta.rebel = { name: '起义军', gender: '男' };
  return meta;
}

export function saveMeta(meta) {
  try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (e) {}
}

export function resetMeta() {
  try { localStorage.removeItem(META_KEY); } catch (e) {}
}

export function loadSettings() {
  return read(SETTINGS_KEY, defaultSettings());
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
  const r = meta.rebel || { name: '起义军', gender: '男' };
  if (meta.gen <= 1) return `第 1 任起义军（${r.gender}）`;
  return `第 ${meta.gen} 任起义军：${r.name}（${r.gender}）`;
}
