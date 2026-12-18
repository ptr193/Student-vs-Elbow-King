import { loadSettings } from './save.js';

// 轻量多语言：界面常用文案（中文 / 英文），叙事文本保持中文
const DICT = {
  zh: {
    title: '大战肘击王',
    subtitle: '起义军的最后一战',
    start: '开始征程',
    continueRun: '继续征程',
    codex: '图鉴',
    collection: '收藏',
    achievements: '成就',
    leaderboard: '排行榜',
    settings: '设置',
    about: '关于',
    cycleSelect: '周目选择',
    back: '返回',
    skip: '跳过',
    pause: '暂停',
    resume: '继续游戏',
    toMenu: '返回主菜单',
    settingsTitle: '设 置',
    language: '语言',
    codexTitle: '图 鉴',
    collectionTitle: '收 藏',
    achievementsTitle: '成 就',
    leaderboardTitle: '排 行 榜',
    weaponTitle: '选择武器',
    cycleSelectTitle: '周目选择',
    tabEnemies: '怪物',
    tabItems: '道具',
    tabNpcs: 'NPC',
    locked: '未解锁',
  },
  en: {
    title: 'ELBOW KING',
    subtitle: 'The Last Stand of the Rebels',
    start: 'Start Journey',
    continueRun: 'Continue',
    codex: 'Codex',
    collection: 'Collection',
    achievements: 'Achievements',
    leaderboard: 'Leaderboard',
    settings: 'Settings',
    about: 'About',
    cycleSelect: 'Cycles',
    back: 'Back',
    skip: 'Skip',
    pause: 'Paused',
    resume: 'Resume',
    toMenu: 'Main Menu',
    settingsTitle: 'SETTINGS',
    language: 'Language',
    codexTitle: 'CODEX',
    collectionTitle: 'COLLECTION',
    achievementsTitle: 'ACHIEVEMENTS',
    leaderboardTitle: 'LEADERBOARD',
    weaponTitle: 'Choose Weapon',
    cycleSelectTitle: 'CYCLES',
    tabEnemies: 'Enemies',
    tabItems: 'Items',
    tabNpcs: 'NPC',
    locked: 'Locked',
  },
};

export function getLang() {
  return loadSettings().lang === 'en' ? 'en' : 'zh';
}

export function t(key) {
  const lang = getLang();
  return (DICT[lang] && DICT[lang][key]) || DICT.zh[key] || key;
}
