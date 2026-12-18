import { CYCLE_CONFIG } from '../core/constants.js';
import { saveMeta } from '../core/save.js';

export function getCycleConfig(cycle) {
  return CYCLE_CONFIG[Math.max(0, Math.min(7, (cycle || 1) - 1))];
}

// 通关某一周目：解锁下一周目、记录速通与全周目计时、处理完结
export function onCycleVictory(meta, cycle, timeMs) {
  meta.cycleCleared = meta.cycleCleared || [];
  if (!meta.cycleCleared.includes(cycle)) meta.cycleCleared.push(cycle);
  meta.maxCycle = Math.max(meta.maxCycle || 1, Math.min(8, cycle + 1));
  if (cycle < 8) meta.cycle = cycle + 1;
  if (cycle === 8) meta.completed = true;
  meta.cycleRun = null;
  meta.succession = null;

  meta.records = meta.records || { speedruns: [], bossKills: {} };
  meta.records.speedruns = meta.records.speedruns || [];
  if (cycle === 1) meta.allCyclesStartMs = Date.now();
  if (cycle === 8 && meta.allCyclesStartMs) {
    meta.records.allCyclesTimeMs = Date.now() - meta.allCyclesStartMs;
  }
  meta.records.speedruns.push({
    cycle, timeMs: Math.round(timeMs || 0), deaths: meta.deaths || 0, at: Date.now(),
  });
  meta.records.speedruns.sort((a, b) => a.timeMs - b.timeMs);
  meta.records.speedruns = meta.records.speedruns.slice(0, 5);
  if (cycle === 1) {
    const d = meta.deaths || 0;
    meta.records.minDeaths = (meta.records.minDeaths === null || meta.records.minDeaths === undefined)
      ? d : Math.min(meta.records.minDeaths, d);
  }
  saveMeta(meta);
}
