// 高清像素画立绘与 CG（AI 生成，裁剪水印并压缩后随包发布）
import menuBg from '../assets/art/menu_bg.jpg';
import introDeparture from '../assets/art/intro_departure.jpg';
import endingLight from '../assets/art/ending_light.jpg';
import heroPortrait from '../assets/art/hero_portrait.jpg';
import zjwPortrait from '../assets/art/zjw_portrait.jpg';
import bossReader from '../assets/art/boss_reader.jpg';
import bossTimer from '../assets/art/boss_timer.jpg';
import bossChalkboard from '../assets/art/boss_chalkboard.jpg';
import bossRanking from '../assets/art/boss_ranking.jpg';
import bossBulletin from '../assets/art/boss_bulletin.jpg';
import bossTribunal from '../assets/art/boss_tribunal.jpg';
import bossOverseer from '../assets/art/boss_overseer.jpg';
import bossBroadcast from '../assets/art/boss_broadcast.jpg';
import bossDivide from '../assets/art/boss_divide.jpg';
import openingVideo from '../assets/video/opening.mp4';

// 透明通道（Alpha）角色贴纸：AI 绿幕生成后抠图流水线处理
import heroAlpha from '../assets/art/alpha/hero.png';
import zjwAlpha from '../assets/art/alpha/zjw.png';
import monPaperling from '../assets/art/alpha/mon_paperling.png';
import monRedmarker from '../assets/art/alpha/mon_redmarker.png';
import monInkdrop from '../assets/art/alpha/mon_inkdrop.png';
import monPaperplane from '../assets/art/alpha/mon_paperplane.png';
import monShredder from '../assets/art/alpha/mon_shredder.png';
import monPunctuator from '../assets/art/alpha/mon_punctuator.png';
import monBellringer from '../assets/art/alpha/mon_bellringer.png';
import monStackpile from '../assets/art/alpha/mon_stackpile.png';
import monEcho from '../assets/art/alpha/mon_echo.png';
import monCorrector from '../assets/art/alpha/mon_corrector.png';
import monPerfect from '../assets/art/alpha/mon_perfect.png';
import monCabinet from '../assets/art/alpha/mon_cabinet.png';
import monShadow from '../assets/art/alpha/mon_shadow.png';
import npcSilent from '../assets/art/alpha/npc_silent.png';
import npcTrader from '../assets/art/alpha/npc_trader.png';
import npcTopStudent from '../assets/art/alpha/npc_top_student.png';
import npcBystander from '../assets/art/alpha/npc_bystander.png';
import npcWatchman from '../assets/art/alpha/npc_watchman.png';

export const ART_IMAGES = {
  art_menu_bg: menuBg,
  art_intro: introDeparture,
  art_ending: endingLight,
  art_hero: heroPortrait,
  art_zjw: zjwPortrait,
  art_boss_reader: bossReader,
  art_boss_timer: bossTimer,
  art_boss_chalkboard: bossChalkboard,
  art_boss_ranking: bossRanking,
  art_boss_bulletin: bossBulletin,
  art_boss_tribunal: bossTribunal,
  art_boss_overseer: bossOverseer,
  art_boss_broadcast: bossBroadcast,
  art_boss_divide: bossDivide,
  // 透明 PNG（带 Alpha 通道）
  art_hero_alpha: heroAlpha,
  art_zjw_alpha: zjwAlpha,
  art_mon_paperling: monPaperling,
  art_mon_redmarker: monRedmarker,
  art_mon_inkdrop: monInkdrop,
  art_mon_paperplane: monPaperplane,
  art_mon_shredder: monShredder,
  art_mon_punctuator: monPunctuator,
  art_mon_bellringer: monBellringer,
  art_mon_stackpile: monStackpile,
  art_mon_echo: monEcho,
  art_mon_corrector: monCorrector,
  art_mon_perfect: monPerfect,
  art_mon_cabinet: monCabinet,
  art_mon_shadow: monShadow,
  art_npc_silent: npcSilent,
  art_npc_trader: npcTrader,
  art_npc_top_student: npcTopStudent,
  art_npc_bystander: npcBystander,
  art_npc_watchman: npcWatchman,
};

// 开场动画视频（Seedance 生成，5 秒循环）
export const VIDEO_ASSETS = {
  video_opening: openingVideo,
};
