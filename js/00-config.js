const CONFIG = {
  // Game version
  VERSION: "1.0.0",
  
  // Timing
  TICK_MS: 100,          // Game tick 100ms (10 per second)
  SKILL_CD: 0.7,         // All skills CD 0.7s
  AUTOSAVE_MS: 300000,   // 5 minutes
  CHECKPOINT_MS: 5000,   // 5 seconds
  OFFLINE_MAX_SEC: 43200, // 12 hours max offline
  OFFLINE_EFFICIENCY: 0.3, // 1/3 of online efficiency
  DAILY_RESET_HOUR: 0,   // Midnight
  SHOP_REFRESH_MS: 900000, // 15 minutes
  
  // Character
  MAX_LEVEL: 60,
  MAX_CHARS: 3,
  STAT_CAP: 100,         // 力/敏/智 max 100
  LUCK_CAP: 30,           // 運氣 training cap 30%
  LUCK_TOTAL_CAP: 50,     // 運氣 total cap 50% (with equipment)
  HP_BASE: 200,
  HP_PER_LEVEL: 50,
  MP_BASE: 50,
  MP_PER_LEVEL: 10,
  STR_HP_BONUS: 5,       // 每10力量 +50 HP
  INT_MP_BONUS: 3,       // 每10智力 +30 MP
  MP_REGEN_BASE: 20,     // Base MP regen per second
  MP_REGEN_INT: 0.5,     // MP regen per INT point
  POTION_CD: 1000,       // Potion cooldown 1s
  
  // Combat
  BASE_CRIT_RATE: 0.05,   // 5% base crit
  CRIT_MULTIPLIER: 1.5,   // 150% crit damage
  MAX_CRIT_RATE: 0.80,    // 80% max
  BASE_HIT_RATE: 0.95,    // 95% base hit
  MIN_HIT_RATE: 0.20,
  MAX_HIT_RATE: 1.0,
  ACCURACY_BONUS: 0.003,  // Each accuracy point +0.3% hit
  DODGE_BASE: 0,
  DEFENSE_FORMULA: 'max(atk - def, 1)', // Fixed damage reduction
  BASE_ATK_SPEED: 1.0,
  ATK_SPEED_PER_DEX: 0.005, // +0.5% per dex
  MAX_ATK_SPEED: 3.0,
  COUNTER_BASE_RATE: 0,
  COUNTER_PER_LUCK: 0.005, // Each luck +0.5% counter
  COUNTER_MAX_RATE: 0.30,  // 30% max (without equipment)
  COUNTER_TOTAL_MAX: 0.50, // 50% with equipment
  COUNTER_COOLDOWN: 500,   // 0.5s between counters
  COUNTER_MULTIPLIER: 1.0, // Normal attack damage
  
  // Training (pentad attributes)
  // weight→str, flexibility→dex, sharpness→int, accuracy→dex+int, counter→luck
  PENTAD_MAP: {
    weight: 'str',
    sharpness: 'int',
    accuracy: ['dex', 'int'], // 0.35 efficiency each
    flexibility: 'dex',
    counter: 'luck'
  },
  ACCURACY_EFFICIENCY: 0.35, // 0.35 for each dex/int from accuracy
  TRAINING_CAPS: {
    sugar_forest: 20,
    rust_machine: 40,
    ice_fire_lake: 60,
    thunder_town: 80,
    gravity_island: 100
  },
  
  // Tier multipliers for training
  TIER_MULTIPLIER: {
    t_sugar: 1.0,
    t_rust: 1.1,
    t_arctic: 1.2,
    t_thunder: 1.35,
    t_gravity: 1.5
  },
  
  // Enhancement
  ENHANCE_COST: 10000,   // 10,000 gold per attempt
  WEAPON_SAFE: 6,        // Weapon safe enhance +6
  ARMOR_SAFE: 4,         // Armor safe enhance +4
  ENHANCE_MAX: 15,
  ENHANCE_TABLE: [
    // [successRate, destroyRate, maintainRate]
    // +0→+6 100% success
    [1.0, 0, 0],    // +0→+1
    [1.0, 0, 0],    // +1→+2
    [1.0, 0, 0],    // +2→+3
    [1.0, 0, 0],    // +3→+4
    [1.0, 0, 0],    // +4→+5
    [1.0, 0, 0],    // +5→+6
    [0.333, 0.667, 0],    // +6→+7
    [0.333, 0.667, 0],    // +7→+8
    [0.333, 0.667, 0],    // +8→+9
    [0.009, 0.667, 0.324], // +9→+10
    [0.008, 0.667, 0.325], // +10→+11
    [0.007, 0.667, 0.326], // +11→+12
    [0.007, 0.667, 0.327], // +12→+13
    [0.006, 0.667, 0.327], // +13→+14
    [0.006, 0.667, 0.327], // +14→+15
  ],
  BLESS_ENHANCE_TABLE: [
    null, null, null, null, null, null, null, null, null,
    [0.033, 0.667, 0.300], // +9→+10
    [0.030, 0.667, 0.303], // +10→+11
    [0.028, 0.667, 0.306], // +11→+12
    [0.026, 0.667, 0.308], // +12→+13
    [0.024, 0.667, 0.310], // +13→+14
    [0.022, 0.667, 0.311], // +14→+15
  ],
  CURSE_EFFECT: 1.0, // Curse scroll always -1
  
  // Enhance ATK bonus per level
  WEAPON_ENHANCE_ATK: [
    0, 10, 10, 10, 10, 10, 10,  // +0~+6: +10 each
    20, 20,                       // +7~+8: +20 each
    35, 35,                       // +9~+10: +35 each
    50, 50, 50, 50, 50            // +11~+15: +50 each
  ],
  // Defense per enhance
  ARMOR_ENHANCE_DEF: {
    // [perLevel_0_4, perLevel_5_8, perLevel_9_15]
    t_sugar:  [1, 1, 2],
    t_rust:   [2, 3, 5],
    t_arctic: [4, 6, 10],
    t_thunder:[7, 12, 18],
    t_gravity:[12, 20, 32]
  },
  
  // Equipment slots
  SLOTS: ['head', 'body', 'legs', 'shoes', 'shield', 'accessory'],
  SLOT_DEFENSE_RATIO: {
    head: 0.20, body: 0.35, legs: 0.20,
    shoes: 0.10, shield: 0.15, accessory: 0
  },
  
  // Tier definitions
  TIERS: {
    t_sugar: { name: '糖衣', order: 0, maxS: 2, totalCap: 35, rates: [0.005, 0.03, 0.08, 0.18, 0.28, 0.28, 0.145] },
    t_rust: { name: '鏽蝕', order: 1, maxS: 2, totalCap: 50, rates: [0.03, 0.10, 0.18, 0.25, 0.25, 0.15, 0.04] },
    t_arctic: { name: '極地', order: 2, maxS: 3, totalCap: 65, rates: [0.08, 0.18, 0.25, 0.25, 0.16, 0.07, 0.01] },
    t_thunder: { name: '雷鳴', order: 3, maxS: 4, totalCap: 80, rates: [0.18, 0.25, 0.28, 0.18, 0.08, 0.03, 0] },
    t_gravity: { name: '萬引', order: 4, maxS: 5, totalCap: 100, rates: [0.30, 0.30, 0.22, 0.12, 0.05, 0.01, 0] }
  },
  // Rank ranges for dice
  RANK_RANGES: [
    { name: 'S', min: 18, max: 20 },
    { name: 'A', min: 15, max: 17 },
    { name: 'B', min: 12, max: 14 },
    { name: 'C', min: 9, max: 11 },
    { name: 'D', min: 6, max: 8 },
    { name: 'E', min: 3, max: 5 },
    { name: 'F', min: 1, max: 2 }
  ],
  
  // Base ATK per tier (weapon)
  WEAPON_BASE_ATK: {
    t_sugar: 50,
    t_rust: 80,
    t_arctic: 130,
    t_thunder: 200,
    t_gravity: 300
  },
  // Base DEF per tier per slot
  ARMOR_BASE_DEF: {
    t_sugar:  { head: 3, body: 7, legs: 5, shoes: 2, shield: 3, accessory: 0 },
    t_rust:   { head: 8, body: 18, legs: 13, shoes: 5, shield: 8, accessory: 0 },
    t_arctic: { head: 18, body: 40, legs: 30, shoes: 12, shield: 18, accessory: 0 },
    t_thunder:{ head: 35, body: 75, legs: 55, shoes: 25, shield: 35, accessory: 0 },
    t_gravity:{ head: 60, body: 130, legs: 95, shoes: 40, shield: 60, accessory: 0 }
  },
  
  // Skill tier base values
  SKILL_TIER_BASE: [30, 55, 100, 180, 320],
  SKILL_TIER_MP: [5, 8, 12, 18, 25],
  SKILL_TIER_NAMES: ['一階', '二階', '三階', '四階', '五階'],
  // Skill tier multiplier by weapon tier
  SKILL_TIER_MULT: {
    t_sugar: 1.0, t_rust: 1.3, t_arctic: 1.7, t_thunder: 2.2, t_gravity: 3.0
  },
  
  // Weapon categories
  WEAPON_CATS: ['sword', 'blade', 'hammer', 'whip', 'staff', 'bow', 'throwing'],
  WEAPON_CAT_NAMES: {
    sword: '劍', blade: '刀', hammer: '槌', whip: '鞭', staff: '棍', bow: '弓', throwing: '暗器'
  },
  
  // Experience table
  EXP_TABLE: [0], // Index 0 = level 1 (0 exp)
  // Filled at init
  
  // Maps
  MAP_ORDER: ['sugar_forest', 'rust_machine', 'ice_fire_lake', 'thunder_town', 'gravity_island'],
  MAP_NAMES: {
    sugar_forest: '糖衣森林', rust_machine: '鏽色機械城',
    ice_fire_lake: '冰火極地湖', thunder_town: '雷鎮',
    gravity_island: '重力島'
  },
  MAP_UNLOCK_LEVEL: {
    sugar_forest: 1, rust_machine: 11,
    ice_fire_lake: 21, thunder_town: 31,
    gravity_island: 41
  },
  MAP_BASE_EXP: {
    sugar_forest: 5, rust_machine: 15,
    ice_fire_lake: 40, thunder_town: 80,
    gravity_island: 150
  },
  MAP_GOLD_RANGE: {
    sugar_forest: [5, 15], rust_machine: [30, 50],
    ice_fire_lake: [60, 100], thunder_town: [120, 180],
    gravity_island: [180, 250]
  },
  MAP_STAGES_PER_MAP: 10,
  BOSS_STAGE: 10,
  
  // Difficulty
  DIFF_NAMES: ['基礎', '易', '難', '噩', '獄', '絕'],
  DIFF_HP_MULT: [1, 1, 1.4, 1.4*1.4, 1.4*1.4*1.4, 1.4*1.4*1.4*1.4],
  DIFF_ATK_MULT: [1, 1, 1.25, 1.25*1.25, 1.25*1.25*1.25, 1.25*1.25*1.25*1.25],
  DIFF_EXP_MULT: [1, 1, 1.15, 1.15*1.15, 1.15*1.15*1.15, 1.15*1.15*1.15*1.15],
  DIFF_DROP_MULT: [1, 1, 1.8, 1.8*1.8, 1.8*1.8*1.8, 1.8*1.8*1.8*1.8],
  DIFF_UNLOCK_LEVEL: [0, 0, 51, 53, 55, 57],
  
  // Equipment drop count ranges per tier
  EQUIP_DROP_COUNT: {
    t_sugar: 1, t_rust: 1, t_arctic: 2,
    t_thunder: 2, t_gravity: 3
  },
  
  // Warehouse
  WAREHOUSE_MAX: 100,
  
  // Decompose fragments
  DECOMPOSE_FRAGMENTS: {
    t_sugar: 1, t_rust: 2, t_arctic: 4, t_thunder: 7, t_gravity: 12
  },
  FRAGMENTS_PER_SCROLL: 5,
  
  // Wash costs per tier
  WASH_COSTS: {
    t_sugar: { full: 2000, single: 5000, lock: 8000 },
    t_rust: { full: 5000, single: 12000, lock: 20000 },
    t_arctic: { full: 15000, single: 35000, lock: 55000 },
    t_thunder: { full: 40000, single: 90000, lock: 140000 },
    t_gravity: { full: 100000, single: 220000, lock: 350000 }
  },
  
  // Affix pool
  AFFIX_NORMAL: [
    { id: 'power', name: '蠻力', desc: '力量技能傷害', minVal: 0.5, maxVal: 2.0 },
    { id: 'agility', name: '靈巧', desc: '敏捷技能傷害', minVal: 0.5, maxVal: 2.0 },
    { id: 'wisdom', name: '睿智', desc: '智力技能傷害', minVal: 0.5, maxVal: 2.0 },
    { id: 'swift', name: '迅捷', desc: '攻擊速度', minVal: 0.5, maxVal: 2.0 },
    { id: 'haste', name: '疾走', desc: '移動速度', minVal: 0.5, maxVal: 2.0 }
  ],
  AFFIX_RARE: [
    { id: 'battle_spirit', name: '戰意', desc: '所有技能傷害', minVal: 1.0, maxVal: 3.5 },
    { id: 'calm', name: '冷靜', desc: '技能冷卻時間', minVal: 1.0, maxVal: 3.5 },
    { id: 'save_mp', name: '省悟', desc: '技能消耗', minVal: 1.0, maxVal: 3.5 },
    { id: 'fortitude', name: '堅韌', desc: '血量上限', minVal: 1.0, maxVal: 3.5 },
    { id: 'iron_wall', name: '鐵壁', desc: '受到傷害', minVal: 1.0, maxVal: 3.5 }
  ],
  AFFIX_EPIC: [
    { id: 'lifesteal', name: '嗜血', desc: '擊殺回血', minVal: 2.0, maxVal: 5.0 },
    { id: 'thorns', name: '尖刺', desc: '反彈傷害', minVal: 2.0, maxVal: 5.0 },
    { id: 'lucky_drop', name: '幸運', desc: '掉落率', minVal: 2.0, maxVal: 5.0 },
    { id: 'luck_stat', name: '運氣', desc: '運氣屬性', minVal: 2.0, maxVal: 5.0, accessoryOnly: true },
    { id: 'gather', name: '蒐集', desc: '強化卷軸掉落', minVal: 2.0, maxVal: 5.0 },
    { id: 'rich', name: '富裕', desc: '金幣獲得', minVal: 2.0, maxVal: 5.0 },
    { id: 'bless', name: '祝福', desc: '強化成功率', minVal: 2.0, maxVal: 5.0 }
  ],
  AFFIX_NEGATIVE: [
    { id: 'weak', name: '虛弱', desc: '力量技能傷害', minVal: 0.5, maxVal: 2.0 },
    { id: 'clumsy', name: '笨拙', desc: '敏捷技能傷害', minVal: 0.5, maxVal: 2.0 },
    { id: 'dull', name: '遲鈍', desc: '智力技能傷害', minVal: 0.5, maxVal: 2.0 },
    { id: 'slow', name: '緩慢', desc: '攻擊速度', minVal: 0.5, maxVal: 2.0 },
    { id: 'heavy', name: '沉重', desc: '移動速度', minVal: 0.5, maxVal: 2.0 },
    { id: 'fragile', name: '脆弱', desc: '受到傷害', minVal: 0.5, maxVal: 2.0 },
    { id: 'weak_hp', name: '體虛', desc: '血量上限', minVal: 0.5, maxVal: 2.0 },
    { id: 'bad_luck', name: '衰運', desc: '掉落率', minVal: 0.5, maxVal: 2.0 },
    { id: 'bad_enhance', name: '厄運', desc: '強化成功率', minVal: 0.5, maxVal: 2.0 }
  ],
  
  // Affix count per tier
  AFFIX_COUNT: {
    t_sugar: [1,1], t_rust: [1,2], t_arctic: [2,2],
    t_thunder: [2,3], t_gravity: [3,3]
  },
  
  // Bond bonuses
  BOND_LEVELS: [
    { level: 30, bonus: { gold: 0.05 } },
    { level: 60, bonus: { exp: 0.05 } },
    { level: 90, bonus: { enhance: 0.02 } },
    { level: 120, bonus: { allStat: 0.03 } },
    { level: 150, bonus: { drop: 0.05 } },
    { level: 180, bonus: { allStat: 0.05 } }
  ],
  
  // Titles
  TITLE_THRESHOLDS: [
    [1, '新手'], [5, '見習冒險者'], [10, '初級冒險家'],
    [15, '中級冒險家'], [20, '高級冒險家'], [25, '菁英冒險家'],
    [30, '勇者'], [35, '資深勇者'], [40, '英雄'],
    [45, '大英雄'], [50, '傳奇英雄'], [55, '傳說英雄'],
    [60, '王國守護者'], [65, '王國英雄'], [70, '至尊勇者'],
    [75, '神選之人'], [80, '神話戰士'], [85, '神域征服者'],
    [90, '星辰征服者'], [95, '時空旅者'], [100, '世界王者'],
    [105, '永恆王者'], [110, '不朽傳說'], [115, '萬界至尊'],
    [120, '混沌主宰'], [125, '創世神使'], [130, '神王'],
    [135, '永恆神王'], [140, '至高神'], [145, '掛機之神']
  ],
  
  // Potion items
  POTIONS: {
    hp_small: { name: '小型藥水', price: 500, hp: 50 },
    hp_medium: { name: '中型藥水', price: 1000, hp: 100 },
    hp_large: { name: '大型藥水', price: 2000, hp: 200 },
    mp_small: { name: '魔力藥水', price: 500, mp: 30 }
  },
  
  // Level unlock table
  LEVEL_UNLOCK: {
    1: '一階技能', 5: '二階技能', 10: '三階技能',
    11: '四階技能', 25: '五階技能'
  }
};

// Build EXP table
(function buildExpTable() {
  const t = CONFIG.EXP_TABLE;
  const ranges = [
    [2, 10, 50],    // Lv.2~10
    [11, 20, 200],  // Lv.11~20
    [21, 30, 400],  // Lv.21~30
    [31, 40, 800],  // Lv.31~40
    [41, 50, 1600], // Lv.41~50
    [51, 60, 4000]  // Lv.51~60
  ];
  let prevCumul = 0;
  let prevNeeded = 100; // Lv1→2 needs 100
  t[1] = 0; // Level 1 starts at 0
  for (const [start, end, baseIncrement] of ranges) {
    let needed = start === 11 ? 800 : start === 21 ? 3600 : start === 31 ? 10400 : start === 41 ? 24000 : start === 51 ? 48000 : prevNeeded;
    let cumulative = t[start - 1] || prevCumul;
    for (let lv = start; lv <= end; lv++) {
      cumulative += needed;
      t[lv] = cumulative;
      needed += baseIncrement;
    }
    prevCumul = cumulative;
    prevNeeded = needed;
  }
})();