import achievements from '../data/achievements.json';
import items from '../config/items.json';
import { saveMeta } from '../core/save.js';

export function getAchievementDefs() {
  return achievements;
}

export function unlockAchievement(meta, id) {
  if (!meta.achievements) meta.achievements = {};
  if (meta.achievements[id]) return null;
  const def = achievements.find(a => a.id === id);
  if (!def) return null;
  meta.achievements[id] = { at: Date.now() };
  return def;
}

// 检查并解锁全部成就；有新解锁时返回列表并弹出横幅提示
export function checkAchievements(scene, meta) {
  const newly = [];
  const add = (id) => {
    const d = unlockAchievement(meta, id);
    if (d) newly.push(d);
  };
  const r = meta.records || {};
  if (meta.clearedRuns > 0) add('first_victory');
  const kills = r.bossKills || {};
  ['reader', 'timer', 'chalkboard', 'ranking', 'bulletin', 'tribunal', 'divide'].forEach(id => {
    if (kills[id]) add('kill_' + id);
  });
  if ((meta.totalPoems || 0) >= 10) add('poet_10');
  if ((meta.totalPoems || 0) >= 50) add('poet_50');
  if ((meta.totalPoems || 0) >= 100) add('poet_100');
  if ((meta.deaths || 0) >= 10) add('death_10');
  if ((meta.deaths || 0) >= 50) add('death_50');
  const totalItems = items.filter(i => i.id !== 'faith').length;
  const seenItems = (meta.seen?.items || []).length;
  if (seenItems >= 10) add('collect_10');
  if (seenItems >= totalItems) add('collect_all');
  if (meta.bestTimeMs && meta.bestTimeMs <= 300000) add('speedrun_5min');
  if (meta.clearedRuns > 0 && (meta.deaths || 0) === 0) add('no_death_run');
  if ((meta.maxCycle || 1) >= 2) add('cycle_2');
  if ((meta.maxCycle || 1) >= 3) add('cycle_3');
  if ((meta.maxCycle || 1) >= 5) add('cycle_5');
  if ((meta.maxCycle || 1) >= 7) add('cycle_7');
  if ((meta.maxCycle || 1) >= 8) add('cycle_8');
  if (meta.completed) add('game_complete');
  if (Object.keys(meta.codex?.npcs || {}).length >= 5) add('npc_all');

  if (newly.length) {
    saveMeta(meta);
    if (scene?.showBanner) {
      newly.forEach((d, i) => {
        setTimeout(() => {
          try {
            if (scene.scene && scene.scene.isActive && !scene.scene.isActive()) return;
            scene.showBanner(`成就解锁：${d.name} — ${d.desc}`, '#ffd43b', 2200);
          } catch (e) {}
        }, i * 2300);
      });
    }
  }
  return newly;
}
