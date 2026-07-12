// 11-achievement.js — Achievement & Title System
// Global: AchievementSystem

var AchievementSystem = (function () {

  // ============================================================
  // ACHIEVEMENT DEFINITIONS
  // ============================================================

  var ACHIEVEMENTS = [
    // ───── 新手成就 (10) ─────
    { id: 'ach_n01', name: '初來乍到', desc: '登入 1 次', category: 'novice', hidden: false,
      check: function (s) { return (s.loginCount || 0) >= 1; } },
    { id: 'ach_n02', name: '第一滴血', desc: '擊殺 1 隻怪物', category: 'novice', hidden: false,
      check: function (s) { return (s.totalKills || 0) >= 1; } },
    { id: 'ach_n03', name: '初露鋒芒', desc: '擊殺 10 隻怪物', category: 'novice', hidden: false,
      check: function (s) { return (s.totalKills || 0) >= 10; } },
    { id: 'ach_n04', name: '小有收穫', desc: '獲得 100 金幣', category: 'novice', hidden: false,
      check: function (s) { return (s.totalGoldEarned || 0) >= 100; } },
    { id: 'ach_n05', name: '初次升級', desc: '角色達 Lv.5', category: 'novice', hidden: false,
      check: function (s) { return (s.maxLevel || 0) >= 5; } },
    { id: 'ach_n06', name: '冒險開始', desc: '通關第 1 關', category: 'novice', hidden: false,
      check: function (s) { return (s.highestStageCleared || 0) >= 1; } },
    { id: 'ach_n07', name: '第一件裝備', desc: '穿戴 1 件裝備', category: 'novice', hidden: false,
      check: function (s) { return (s.everEquipped || 0) >= 1; } },
    { id: 'ach_n08', name: '初學技能', desc: '學會 1 個技能', category: 'novice', hidden: false,
      check: function (s) { return (s.skillsLearned || 0) >= 1; } },
    { id: 'ach_n09', name: '初次掛機', desc: '掛機 30 分鐘', category: 'novice', hidden: false,
      check: function (s) { return (s.totalPlayMinutes || 0) >= 30; } },
    { id: 'ach_n10', name: '每日報到', desc: '連續登入 3 天', category: 'novice', hidden: false,
      check: function (s) { return (s.consecutiveLogins || 0) >= 3; } },

    // ───── 戰鬥成就 (12) ─────
    { id: 'ach_b01', name: '怪物獵人', desc: '擊殺 100 隻怪物', category: 'combat', hidden: false,
      check: function (s) { return (s.totalKills || 0) >= 100; } },
    { id: 'ach_b02', name: '百人斬', desc: '擊殺 500 隻怪物', category: 'combat', hidden: false,
      check: function (s) { return (s.totalKills || 0) >= 500; } },
    { id: 'ach_b03', name: '千人斬', desc: '擊殺 1,000 隻怪物', category: 'combat', hidden: false,
      check: function (s) { return (s.totalKills || 0) >= 1000; } },
    { id: 'ach_b04', name: '萬人敵', desc: '擊殺 10,000 隻怪物', category: 'combat', hidden: false,
      check: function (s) { return (s.totalKills || 0) >= 10000; } },
    { id: 'ach_b05', name: '十萬屠戮', desc: '擊殺 100,000 隻怪物', category: 'combat', hidden: false,
      check: function (s) { return (s.totalKills || 0) >= 100000; } },
    { id: 'ach_b06', name: 'Boss獵人', desc: '擊殺 10 隻 Boss', category: 'combat', hidden: false,
      check: function (s) { return (s.bossKills || 0) >= 10; } },
    { id: 'ach_b07', name: 'Boss終結者', desc: '擊殺 100 隻 Boss', category: 'combat', hidden: false,
      check: function (s) { return (s.bossKills || 0) >= 100; } },
    { id: 'ach_b08', name: 'Boss毀滅者', desc: '擊殺 500 隻 Boss', category: 'combat', hidden: false,
      check: function (s) { return (s.bossKills || 0) >= 500; } },
    { id: 'ach_b09', name: '暴擊高手', desc: '暴擊 1,000 次', category: 'combat', hidden: false,
      check: function (s) { return (s.totalCrits || 0) >= 1000; } },
    { id: 'ach_b10', name: '一擊必殺', desc: '單次造成 10,000 傷害', category: 'combat', hidden: false,
      check: function (s) { return (s.maxSingleDamage || 0) >= 10000; } },
    { id: 'ach_b11', name: '生存專家', desc: '100 場戰鬥未死亡', category: 'combat', hidden: false,
      check: function (s) { return (s.maxWinStreak || 0) >= 100; } },
    { id: 'ach_b12', name: '不敗神話', desc: '500 場戰鬥未死亡', category: 'combat', hidden: false,
      check: function (s) { return (s.maxWinStreak || 0) >= 500; } },

    // ───── 掛機成就 (10) ─────
    { id: 'ach_a01', name: '小睡一下', desc: '掛機 1 小時', category: 'afk', hidden: false,
      check: function (s) { return (s.totalPlayMinutes || 0) >= 60; } },
    { id: 'ach_a02', name: '午睡高手', desc: '掛機 5 小時', category: 'afk', hidden: false,
      check: function (s) { return (s.totalPlayMinutes || 0) >= 300; } },
    { id: 'ach_a03', name: '夜貓子', desc: '掛機 12 小時', category: 'afk', hidden: false,
      check: function (s) { return (s.totalPlayMinutes || 0) >= 720; } },
    { id: 'ach_a04', name: '不眠不休', desc: '掛機 24 小時', category: 'afk', hidden: false,
      check: function (s) { return (s.totalPlayMinutes || 0) >= 1440; } },
    { id: 'ach_a05', name: '放置玩家', desc: '累積掛機 100 小時', category: 'afk', hidden: false,
      check: function (s) { return (s.totalPlayMinutes || 0) >= 6000; } },
    { id: 'ach_a06', name: '放置高手', desc: '累積掛機 300 小時', category: 'afk', hidden: false,
      check: function (s) { return (s.totalPlayMinutes || 0) >= 18000; } },
    { id: 'ach_a07', name: '放置達人', desc: '累積掛機 500 小時', category: 'afk', hidden: false,
      check: function (s) { return (s.totalPlayMinutes || 0) >= 30000; } },
    { id: 'ach_a08', name: '放置宗師', desc: '累積掛機 1,000 小時', category: 'afk', hidden: false,
      check: function (s) { return (s.totalPlayMinutes || 0) >= 60000; } },
    { id: 'ach_a09', name: '放置傳說', desc: '累積掛機 2,000 小時', category: 'afk', hidden: false,
      check: function (s) { return (s.totalPlayMinutes || 0) >= 120000; } },
    { id: 'ach_a10', name: '永不停歇', desc: '累積掛機 5,000 小時', category: 'afk', hidden: false,
      check: function (s) { return (s.totalPlayMinutes || 0) >= 300000; } },

    // ───── 財富成就 (7) ─────
    { id: 'ach_w01', name: '第一桶金', desc: '累積 1,000 金幣', category: 'wealth', hidden: false,
      check: function (s) { return (s.totalGoldEarned || 0) >= 1000; } },
    { id: 'ach_w02', name: '小富翁', desc: '累積 10,000 金幣', category: 'wealth', hidden: false,
      check: function (s) { return (s.totalGoldEarned || 0) >= 10000; } },
    { id: 'ach_w03', name: '富豪', desc: '累積 100,000 金幣', category: 'wealth', hidden: false,
      check: function (s) { return (s.totalGoldEarned || 0) >= 100000; } },
    { id: 'ach_w04', name: '百萬富翁', desc: '累積 1,000,000 金幣', category: 'wealth', hidden: false,
      check: function (s) { return (s.totalGoldEarned || 0) >= 1000000; } },
    { id: 'ach_w05', name: '千萬富翁', desc: '累積 10,000,000 金幣', category: 'wealth', hidden: false,
      check: function (s) { return (s.totalGoldEarned || 0) >= 10000000; } },
    { id: 'ach_w06', name: '億萬富翁', desc: '累積 100,000,000 金幣', category: 'wealth', hidden: false,
      check: function (s) { return (s.totalGoldEarned || 0) >= 100000000; } },
    { id: 'ach_w07', name: '財神降臨', desc: '累積 1,000,000,000 金幣', category: 'wealth', hidden: false,
      check: function (s) { return (s.totalGoldEarned || 0) >= 1000000000; } },

    // ───── 裝備成就 (10) ─────
    { id: 'ach_e01', name: '收藏新手', desc: '收集 10 件裝備', category: 'equip', hidden: false,
      check: function (s) { return (s.totalEquipCollected || 0) >= 10; } },
    { id: 'ach_e02', name: '收藏達人', desc: '收集 50 件裝備', category: 'equip', hidden: false,
      check: function (s) { return (s.totalEquipCollected || 0) >= 50; } },
    { id: 'ach_e03', name: '神兵收藏家', desc: '收集 100 件裝備', category: 'equip', hidden: false,
      check: function (s) { return (s.totalEquipCollected || 0) >= 100; } },
    { id: 'ach_e04', name: '初步強化', desc: '強化 +5', category: 'equip', hidden: false,
      check: function (s) { return (s.maxEnhance || 0) >= 5; } },
    { id: 'ach_e05', name: '強化高手', desc: '強化 +10', category: 'equip', hidden: false,
      check: function (s) { return (s.maxEnhance || 0) >= 10; } },
    { id: 'ach_e06', name: '強化大師', desc: '強化 +15', category: 'equip', hidden: false,
      check: function (s) { return (s.maxEnhance || 0) >= 15; } },
    { id: 'ach_e07', name: '糖衣套裝', desc: '全套糖衣裝備', category: 'equip', hidden: false,
      check: function (s) { return s.fullSetTier === 't_sugar'; } },
    { id: 'ach_e08', name: '雷鳴套裝', desc: '全套雷鳴裝備', category: 'equip', hidden: false,
      check: function (s) { return s.fullSetTier === 't_thunder'; } },
    { id: 'ach_e09', name: '萬引套裝', desc: '全套萬引裝備', category: 'equip', hidden: false,
      check: function (s) { return s.fullSetTier === 't_gravity'; } },
    { id: 'ach_e10', name: '極地套裝', desc: '全套極地裝備', category: 'equip', hidden: false,
      check: function (s) { return s.fullSetTier === 't_arctic'; } },

    // ───── 技能成就 (10) ─────
    { id: 'ach_s01', name: '學徒之路', desc: '學會 5 個技能', category: 'skill', hidden: false,
      check: function (s) { return (s.skillsLearned || 0) >= 5; } },
    { id: 'ach_s02', name: '博學多聞', desc: '學會 10 個技能', category: 'skill', hidden: false,
      check: function (s) { return (s.skillsLearned || 0) >= 10; } },
    { id: 'ach_s03', name: '三階入門', desc: '學會三階技能', category: 'skill', hidden: false,
      check: function (s) { return (s.highestSkillTier || 0) >= 2; } },
    { id: 'ach_s04', name: '四階突破', desc: '學會四階技能', category: 'skill', hidden: false,
      check: function (s) { return (s.highestSkillTier || 0) >= 3; } },
    { id: 'ach_s05', name: '五階覺醒', desc: '學會五階技能', category: 'skill', hidden: false,
      check: function (s) { return (s.highestSkillTier || 0) >= 4; } },
    { id: 'ach_s06', name: '技能洪流', desc: '技能累積造成 100 萬傷害', category: 'skill', hidden: false,
      check: function (s) { return (s.totalSkillDamage || 0) >= 1000000; } },
    { id: 'ach_s07', name: '技能獵手', desc: '技能擊殺 1,000 隻怪物', category: 'skill', hidden: false,
      check: function (s) { return (s.skillKills || 0) >= 1000; } },
    { id: 'ach_s08', name: '全武精通', desc: '全技能解鎖', category: 'skill', hidden: false,
      check: function (s) { return (s.skillsLearned || 0) >= 70; } },
    { id: 'ach_s09', name: '技能宗師', desc: '技能累積造成 1,000 萬傷害', category: 'skill', hidden: false,
      check: function (s) { return (s.totalSkillDamage || 0) >= 10000000; } },
    { id: 'ach_s10', name: '魔力源泉', desc: '技能擊殺 10,000 隻怪物', category: 'skill', hidden: false,
      check: function (s) { return (s.skillKills || 0) >= 10000; } },

    // ───── 隱藏成就 (9) ─────
    { id: 'ach_h01', name: '屢敗屢戰', desc: '被怪物擊敗 100 次', category: 'hidden', hidden: true,
      check: function (s) { return (s.totalDeaths || 0) >= 100; } },
    { id: 'ach_h02', name: '空手搏龍', desc: '空手擊敗 Boss', category: 'hidden', hidden: true,
      check: function (s) { return (s.barehandBossKill || false); } },
    { id: 'ach_h03', name: '閃電戰', desc: '一分鐘內擊殺 Boss', category: 'hidden', hidden: true,
      check: function (s) { return (s.fastestBossKillSec || Infinity) <= 60; } },
    { id: 'ach_h04', name: '純武通行', desc: '全程不用技能通關', category: 'hidden', hidden: true,
      check: function (s) { return (s.noSkillStageClear || false); } },
    { id: 'ach_h05', name: '白裝傳說', desc: '全身白裝通關', category: 'hidden', hidden: true,
      check: function (s) { return (s.whiteGearClear || false); } },
    { id: 'ach_h06', name: '離線倖存者', desc: '七天未登入仍存活', category: 'hidden', hidden: true,
      check: function (s) { return (s.offlineSevenDays || false); } },
    { id: 'ach_h07', name: '連鎖暴擊', desc: '連續暴擊 10 次', category: 'hidden', hidden: true,
      check: function (s) { return (s.maxConsecutiveCrits || 0) >= 10; } },
    { id: 'ach_h08', name: '絕處逢生', desc: '剩 1 點 HP 獲勝', category: 'hidden', hidden: true,
      check: function (s) { return (s.oneHpWin || false); } },
    { id: 'ach_h09', name: '幸運之神', desc: '觸發保底 50 次', category: 'hidden', hidden: true,
      check: function (s) { return (s.pityTriggerCount || 0) >= 50; } }
  ];

  // Quick lookup
  var ACH_MAP = {};
  for (var i = 0; i < ACHIEVEMENTS.length; i++) {
    ACH_MAP[ACHIEVEMENTS[i].id] = ACHIEVEMENTS[i];
  }

  // ============================================================
  // REWARD TIER SYSTEM
  // ============================================================

  function _generalTier(ach) {
    var c = ach.category;
    if (c === 'wealth') return 0;
    if (c === 'hidden') return 0;
    if (c === 'novice') {
      if (ach.id === 'ach_n01' || ach.id === 'ach_n02' || ach.id === 'ach_n07' || ach.id === 'ach_n08') return 1;
      if (ach.id === 'ach_n03' || ach.id === 'ach_n04' || ach.id === 'ach_n05' || ach.id === 'ach_n06' || ach.id === 'ach_n09') return 2;
      return 3;
    }
    if (c === 'combat') {
      if (ach.id === 'ach_b01' || ach.id === 'ach_b06') return 3;
      if (ach.id === 'ach_b02' || ach.id === 'ach_b07' || ach.id === 'ach_b09') return 3;
      if (ach.id === 'ach_b03' || ach.id === 'ach_b08' || ach.id === 'ach_b10') return 4;
      if (ach.id === 'ach_b11') return 4;
      if (ach.id === 'ach_b04' || ach.id === 'ach_b05' || ach.id === 'ach_b12') return 5;
      return 3;
    }
    if (c === 'afk') {
      if (ach.id === 'ach_a01' || ach.id === 'ach_a02') return 2;
      if (ach.id === 'ach_a03' || ach.id === 'ach_a04') return 3;
      if (ach.id === 'ach_a05' || ach.id === 'ach_a06') return 4;
      return 5;
    }
    if (c === 'equip') {
      if (ach.id === 'ach_e01') return 2;
      if (ach.id === 'ach_e02' || ach.id === 'ach_e04') return 3;
      if (ach.id === 'ach_e03' || ach.id === 'ach_e05') return 4;
      return 5;
    }
    if (c === 'skill') {
      if (ach.id === 'ach_s01' || ach.id === 'ach_s03') return 3;
      if (ach.id === 'ach_s02' || ach.id === 'ach_s04' || ach.id === 'ach_s07') return 3;
      if (ach.id === 'ach_s05' || ach.id === 'ach_s06') return 4;
      return 5;
    }
    return 3;
  }

  var REWARD_TABLE = {
    1: { gold: 50, scrolls: 0, blessScrolls: 0, stones: 0 },
    2: { gold: 150, scrolls: 1, blessScrolls: 0, stones: 0 },
    3: { gold: 800, scrolls: 2, blessScrolls: 0, stones: 0 },
    4: { gold: 5000, scrolls: 0, blessScrolls: 1, stones: 0 },
    5: { gold: 20000, scrolls: 0, blessScrolls: 0, stones: 3 }
  };

  var WEALTH_REWARDS = [
    { id: 'ach_w01', stones: 1 },
    { id: 'ach_w02', stones: 1 },
    { id: 'ach_w03', stones: 2 },
    { id: 'ach_w04', stones: 2 },
    { id: 'ach_w05', stones: 3 },
    { id: 'ach_w06', stones: 4 },
    { id: 'ach_w07', stones: 10 }
  ];

  var HIDDEN_REWARDS = {
    'ach_h01': { stones: 1 },
    'ach_h02': { scrolls: 0, blessScrolls: 1, stones: 0, affixProtect: 1 },
    'ach_h03': { scrolls: 0, blessScrolls: 1, stones: 0, affixProtect: 1 },
    'ach_h04': { scrolls: 0, blessScrolls: 0, stones: 0, affixProtect: 1 },
    'ach_h05': { scrolls: 0, blessScrolls: 0, stones: 0, affixProtect: 1 },
    'ach_h06': { scrolls: 0, blessScrolls: 0, protectScroll: 1, stones: 0 },
    'ach_h07': { scrolls: 0, blessScrolls: 0, stones: 0, affixProtect: 1 },
    'ach_h08': { stones: 1 },
    'ach_h09': { scrolls: 0, blessScrolls: 0, protectScroll: 1, stones: 0 }
  };

  function getAchievementReward(achievementId) {
    var ach = ACH_MAP[achievementId];
    if (!ach) return null;

    if (ach.category === 'wealth') {
      for (var i = 0; i < WEALTH_REWARDS.length; i++) {
        if (WEALTH_REWARDS[i].id === achievementId) {
          return { gold: 0, scrolls: 0, blessScrolls: 0, stones: WEALTH_REWARDS[i].stones };
        }
      }
      return { gold: 0, scrolls: 0, blessScrolls: 0, stones: 1 };
    }

    if (ach.category === 'hidden') {
      var hr = HIDDEN_REWARDS[achievementId] || { stones: 1 };
      return { gold: 0, scrolls: hr.scrolls || 0, blessScrolls: hr.blessScrolls || 0, stones: hr.stones || 0, protectScroll: hr.protectScroll || 0, affixProtect: hr.affixProtect || 0 };
    }

    var tier = _generalTier(ach);
    return REWARD_TABLE[tier] || REWARD_TABLE[3];
  }

  // ============================================================
  // CORE METHODS
  // ============================================================

  function checkAll(stats) {
    var newlyUnlocked = [];
    for (var i = 0; i < ACHIEVEMENTS.length; i++) {
      var ach = ACHIEVEMENTS[i];
      if (!stats.unlocked || stats.unlocked.indexOf(ach.id) === -1) {
        if (ach.check(stats)) {
          newlyUnlocked.push(ach.id);
        }
      }
    }
    return newlyUnlocked;
  }

  function isUnlocked(achievementId, unlockedList) {
    return unlockedList && unlockedList.indexOf(achievementId) !== -1;
  }

  function getProgress(achievementId, stats) {
    var ach = ACH_MAP[achievementId];
    if (!ach) return { current: 0, needed: 1 };

    if (ach.id === 'ach_n01') return _p(stats.loginCount || 0, 1);
    if (ach.id === 'ach_n02') return _p(stats.totalKills || 0, 1);
    if (ach.id === 'ach_n03') return _p(stats.totalKills || 0, 10);
    if (ach.id === 'ach_n04') return _p(stats.totalGoldEarned || 0, 100);
    if (ach.id === 'ach_n05') return _p(stats.maxLevel || 0, 5);
    if (ach.id === 'ach_n06') return _p(stats.highestStageCleared || 0, 1);
    if (ach.id === 'ach_n07') return _p(stats.everEquipped || 0, 1);
    if (ach.id === 'ach_n08') return _p(stats.skillsLearned || 0, 1);
    if (ach.id === 'ach_n09') return _p(stats.totalPlayMinutes || 0, 30);
    if (ach.id === 'ach_n10') return _p(stats.consecutiveLogins || 0, 3);

    if (ach.id === 'ach_b01') return _p(stats.totalKills || 0, 100);
    if (ach.id === 'ach_b02') return _p(stats.totalKills || 0, 500);
    if (ach.id === 'ach_b03') return _p(stats.totalKills || 0, 1000);
    if (ach.id === 'ach_b04') return _p(stats.totalKills || 0, 10000);
    if (ach.id === 'ach_b05') return _p(stats.totalKills || 0, 100000);
    if (ach.id === 'ach_b06') return _p(stats.bossKills || 0, 10);
    if (ach.id === 'ach_b07') return _p(stats.bossKills || 0, 100);
    if (ach.id === 'ach_b08') return _p(stats.bossKills || 0, 500);
    if (ach.id === 'ach_b09') return _p(stats.totalCrits || 0, 1000);
    if (ach.id === 'ach_b10') return _p(stats.maxSingleDamage || 0, 10000);
    if (ach.id === 'ach_b11') return _p(stats.maxWinStreak || 0, 100);
    if (ach.id === 'ach_b12') return _p(stats.maxWinStreak || 0, 500);

    if (ach.id === 'ach_a01') return _p(stats.totalPlayMinutes || 0, 60);
    if (ach.id === 'ach_a02') return _p(stats.totalPlayMinutes || 0, 300);
    if (ach.id === 'ach_a03') return _p(stats.totalPlayMinutes || 0, 720);
    if (ach.id === 'ach_a04') return _p(stats.totalPlayMinutes || 0, 1440);
    if (ach.id === 'ach_a05') return _p(stats.totalPlayMinutes || 0, 6000);
    if (ach.id === 'ach_a06') return _p(stats.totalPlayMinutes || 0, 18000);
    if (ach.id === 'ach_a07') return _p(stats.totalPlayMinutes || 0, 30000);
    if (ach.id === 'ach_a08') return _p(stats.totalPlayMinutes || 0, 60000);
    if (ach.id === 'ach_a09') return _p(stats.totalPlayMinutes || 0, 120000);
    if (ach.id === 'ach_a10') return _p(stats.totalPlayMinutes || 0, 300000);

    if (ach.id === 'ach_w01') return _p(stats.totalGoldEarned || 0, 1000);
    if (ach.id === 'ach_w02') return _p(stats.totalGoldEarned || 0, 10000);
    if (ach.id === 'ach_w03') return _p(stats.totalGoldEarned || 0, 100000);
    if (ach.id === 'ach_w04') return _p(stats.totalGoldEarned || 0, 1000000);
    if (ach.id === 'ach_w05') return _p(stats.totalGoldEarned || 0, 10000000);
    if (ach.id === 'ach_w06') return _p(stats.totalGoldEarned || 0, 100000000);
    if (ach.id === 'ach_w07') return _p(stats.totalGoldEarned || 0, 1000000000);

    if (ach.id === 'ach_e01') return _p(stats.totalEquipCollected || 0, 10);
    if (ach.id === 'ach_e02') return _p(stats.totalEquipCollected || 0, 50);
    if (ach.id === 'ach_e03') return _p(stats.totalEquipCollected || 0, 100);
    if (ach.id === 'ach_e04') return _p(stats.maxEnhance || 0, 5);
    if (ach.id === 'ach_e05') return _p(stats.maxEnhance || 0, 10);
    if (ach.id === 'ach_e06') return _p(stats.maxEnhance || 0, 15);

    if (ach.id === 'ach_s01') return _p(stats.skillsLearned || 0, 5);
    if (ach.id === 'ach_s02') return _p(stats.skillsLearned || 0, 10);
    if (ach.id === 'ach_s06') return _p(stats.totalSkillDamage || 0, 1000000);
    if (ach.id === 'ach_s07') return _p(stats.skillKills || 0, 1000);
    if (ach.id === 'ach_s08') return _p(stats.skillsLearned || 0, 70);
    if (ach.id === 'ach_s09') return _p(stats.totalSkillDamage || 0, 10000000);
    if (ach.id === 'ach_s10') return _p(stats.skillKills || 0, 10000);

    if (ach.id === 'ach_h01') return _p(stats.totalDeaths || 0, 100);
    if (ach.id === 'ach_h07') return _p(stats.maxConsecutiveCrits || 0, 10);
    if (ach.id === 'ach_h09') return _p(stats.pityTriggerCount || 0, 50);

    var done = ach.check(stats) ? 1 : 0;
    return { current: done, needed: 1 };
  }

  function _p(current, needed) {
    return { current: current, needed: needed };
  }

  // ============================================================
  // TITLE SYSTEM
  // ============================================================

  function getTitle(achievementCount) {
    var thresholds = CONFIG.TITLE_THRESHOLDS;
    var title = '新手';
    for (var i = 0; i < thresholds.length; i++) {
      if (achievementCount >= thresholds[i][0]) {
        title = thresholds[i][1];
      }
    }
    return title;
  }

  // Special title categories
  var SPECIAL_TITLES = [
    {
      id: 'boss_slayer',
      name: 'Boss終結者',
      condition: function (unlocked) {
        return _allCategoryUnlocked('combat', unlocked) &&
          isUnlocked('ach_b06', unlocked) && isUnlocked('ach_b07', unlocked) && isUnlocked('ach_b08', unlocked);
      }
    },
    {
      id: 'phoenix',
      name: '不死鳥',
      condition: function (unlocked) {
        return isUnlocked('ach_h01', unlocked);
      }
    },
    {
      id: 'lucky_child',
      name: '幸運之子',
      condition: function (unlocked) {
        return _allCategoryUnlocked('hidden', unlocked);
      }
    },
    {
      id: 'collector',
      name: '神兵收藏家',
      condition: function (unlocked) {
        return _allCategoryUnlocked('equip', unlocked);
      }
    },
    {
      id: 'wealth_god',
      name: '財神眷顧',
      condition: function (unlocked) {
        return _allCategoryUnlocked('wealth', unlocked);
      }
    },
    {
      id: 'afk_master',
      name: '掛機大師',
      condition: function (unlocked) {
        return _allCategoryUnlocked('afk', unlocked);
      }
    },
    {
      id: 'afk_king',
      name: '放置之王',
      condition: function (unlocked) {
        return _allCategoryUnlocked('afk', unlocked) && _allCategoryUnlocked('hidden', unlocked);
      }
    },
    {
      id: 'crit_god',
      name: '暴擊之神',
      condition: function (unlocked) {
        return isUnlocked('ach_b09', unlocked);
      }
    },
    {
      id: 'monster_slayer',
      name: '魔物克星',
      condition: function (unlocked) {
        return _allCategoryUnlocked('combat', unlocked);
      }
    },
    {
      id: 'supreme_conqueror',
      name: '至尊征服者',
      condition: function (unlocked) {
        return _allNonHiddenUnlocked(unlocked);
      }
    },
    {
      id: 'legend_maker',
      name: '傳說締造者',
      condition: function (unlocked) {
        return _allUnlocked(unlocked);
      }
    },
    {
      id: 'child_of_creation',
      name: '創世之子',
      condition: function (unlocked, titleList) {
        return _allUnlocked(unlocked) && titleList && titleList.length >= SPECIAL_TITLES.length;
      }
    }
  ];

  function _allCategoryUnlocked(category, unlocked) {
    if (!unlocked) return false;
    for (var i = 0; i < ACHIEVEMENTS.length; i++) {
      if (ACHIEVEMENTS[i].category === category) {
        if (unlocked.indexOf(ACHIEVEMENTS[i].id) === -1) return false;
      }
    }
    return true;
  }

  function _allNonHiddenUnlocked(unlocked) {
    if (!unlocked) return false;
    for (var i = 0; i < ACHIEVEMENTS.length; i++) {
      if (!ACHIEVEMENTS[i].hidden) {
        if (unlocked.indexOf(ACHIEVEMENTS[i].id) === -1) return false;
      }
    }
    return true;
  }

  function _allUnlocked(unlocked) {
    if (!unlocked) return false;
    return unlocked.length >= ACHIEVEMENTS.length;
  }

  function getSpecialTitles(unlockedAchievements) {
    var result = [];
    for (var i = 0; i < SPECIAL_TITLES.length; i++) {
      if (SPECIAL_TITLES[i].condition(unlockedAchievements)) {
        result.push(SPECIAL_TITLES[i].name);
      }
    }
    return result;
  }

  // ============================================================
  // TITLE BONUS CALCULATION
  // ============================================================

  function calculateTitleBonus(titles) {
    var bonus = {
      allStatBonus: 0,
      goldBonus: 0,
      dropBonus: 0,
      critBonus: 0,
      offlineCapBonus: 0
    };
    if (!titles) return bonus;

    for (var i = 0; i < titles.length; i++) {
      var t = titles[i];

      if (t === '王國守護者') bonus.allStatBonus += 0.01;
      if (t === '傳說締造者') bonus.allStatBonus += 0.02;
      if (t === '創世之子') bonus.allStatBonus += 0.03;

      if (t === '掛機大師') bonus.offlineCapBonus += 1;
      if (t === '放置之王') bonus.offlineCapBonus += 2;

      if (t === '財神眷顧') bonus.goldBonus += 0.02;

      if (t === '暴擊之神') bonus.critBonus += 0.01;

      if (t === '幸運之子') bonus.dropBonus += 0.02;
      if (t === '神兵收藏家') bonus.allStatBonus += 0.01;
      if (t === '魔物克星') bonus.allStatBonus += 0.01;
    }

    return bonus;
  }

  // ============================================================
  // PUBLIC API
  // ============================================================

  return {
    ACHIEVEMENTS: ACHIEVEMENTS,
    SPECIAL_TITLES: SPECIAL_TITLES,
    checkAll: checkAll,
    isUnlocked: isUnlocked,
    getProgress: getProgress,
    getTitle: getTitle,
    getSpecialTitles: getSpecialTitles,
    calculateTitleBonus: calculateTitleBonus,
    getAchievementReward: getAchievementReward,
    getAchievement: function (id) { return ACH_MAP[id] || null; },
    getTotalCount: function () { return ACHIEVEMENTS.length; },
    getCategoryCount: function (category) {
      var count = 0;
      for (var i = 0; i < ACHIEVEMENTS.length; i++) {
        if (ACHIEVEMENTS[i].category === category) count++;
      }
      return count;
    }
  };
})();
