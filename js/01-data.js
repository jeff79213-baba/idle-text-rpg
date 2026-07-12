var GAME_DATA = {};

// ============================================================
// 1. MONSTERS — Per map definitions
//    type: weak / medium / strong / special / boss
//    expMult applied to map base EXP (CONFIG.MAP_BASE_EXP)
// ============================================================
GAME_DATA.MONSTERS = {
  sugar_forest: [
    // --- Weak base ---
    { id: 'm_sw1', name: '糖果工蟲', type: 'weak', hp: 80, atkMin: 5, atkMax: 10, expMult: 1.0 },
    { id: 'm_sw2', name: '糖果兵蟲', type: 'weak', hp: 80, atkMin: 5, atkMax: 10, expMult: 1.0 },
    // --- Medium base ---
    { id: 'm_sm1', name: '糖果侍者', type: 'medium', hp: 160, atkMin: 15, atkMax: 25, expMult: 1.5 },
    { id: 'm_sm2', name: '糖果護衛', type: 'medium', hp: 200, atkMin: 15, atkMax: 25, expMult: 1.5 },
    // --- Strong base ---
    { id: 'm_ss1', name: '糖果將軍', type: 'strong', hp: 300, atkMin: 30, atkMax: 40, expMult: 2.5 },
    { id: 'm_ss2', name: '糖果領主', type: 'strong', hp: 350, atkMin: 30, atkMax: 40, expMult: 2.5 },
    // --- Special ---
    { id: 'm_sp1', name: '蜜糖蝸牛', type: 'special', hp: 200, atkMin: 15, atkMax: 25, expMult: 2.0 },
    { id: 'm_sp2', name: '花色毒蛾', type: 'special', hp: 230, atkMin: 20, atkMax: 30, expMult: 2.3 },
    { id: 'm_sp3', name: '糖衣狼', type: 'special', hp: 300, atkMin: 30, atkMax: 50, expMult: 2.6 },
    { id: 'm_sp4', name: '七彩蝶妖', type: 'special', hp: 350, atkMin: 30, atkMax: 50, expMult: 3.0 },
    // --- Boss ---
    { id: 'm_sb', name: '變異糖果王', type: 'boss', hp: 1500, atkMin: 100, atkMax: 130, expMult: 10.0 }
  ],

  rust_machine: [
    { id: 'm_rw1', name: '鐵門奴才', type: 'weak', hp: 200, atkMin: 30, atkMax: 45, expMult: 1.0 },
    { id: 'm_rw2', name: '鐵門丫鬟', type: 'weak', hp: 200, atkMin: 30, atkMax: 45, expMult: 1.0 },
    { id: 'm_rm1', name: '鐵門管家', type: 'medium', hp: 400, atkMin: 50, atkMax: 75, expMult: 1.5 },
    { id: 'm_rm2', name: '鐵門車夫', type: 'medium', hp: 500, atkMin: 50, atkMax: 75, expMult: 1.5 },
    { id: 'm_rs1', name: '鐵門教頭', type: 'strong', hp: 750, atkMin: 80, atkMax: 110, expMult: 2.5 },
    { id: 'm_rs2', name: '鐵門宗師', type: 'strong', hp: 875, atkMin: 80, atkMax: 110, expMult: 2.5 },
    { id: 'm_rp1', name: '鐵齒虎', type: 'special', hp: 500, atkMin: 55, atkMax: 80, expMult: 2.0 },
    { id: 'm_rp2', name: '鋼背駝公', type: 'special', hp: 575, atkMin: 65, atkMax: 90, expMult: 2.3 },
    { id: 'm_rp3', name: '十臂鐵蛛', type: 'special', hp: 750, atkMin: 80, atkMax: 120, expMult: 2.6 },
    { id: 'm_rp4', name: '鐵扇花娘', type: 'special', hp: 875, atkMin: 80, atkMax: 120, expMult: 3.0 },
    { id: 'm_rb', name: '機械暴走蛛', type: 'boss', hp: 4000, atkMin: 250, atkMax: 350, expMult: 10.0 }
  ],

  ice_fire_lake: [
    { id: 'm_iw1', name: '極地僕役', type: 'weak', hp: 400, atkMin: 80, atkMax: 120, expMult: 1.0 },
    { id: 'm_iw2', name: '極地侍僧', type: 'weak', hp: 400, atkMin: 80, atkMax: 120, expMult: 1.0 },
    { id: 'm_im1', name: '極地護衛', type: 'medium', hp: 800, atkMin: 120, atkMax: 180, expMult: 1.5 },
    { id: 'm_im2', name: '極地騎士', type: 'medium', hp: 1000, atkMin: 120, atkMax: 180, expMult: 1.5 },
    { id: 'm_is1', name: '極地賢者', type: 'strong', hp: 1500, atkMin: 200, atkMax: 280, expMult: 2.5 },
    { id: 'm_is2', name: '極地主宰', type: 'strong', hp: 1750, atkMin: 200, atkMax: 280, expMult: 2.5 },
    { id: 'm_ip1', name: '霜牙虎', type: 'special', hp: 1000, atkMin: 140, atkMax: 200, expMult: 2.0 },
    { id: 'm_ip2', name: '焰羽鳳', type: 'special', hp: 1150, atkMin: 160, atkMax: 220, expMult: 2.3 },
    { id: 'm_ip3', name: '冰晶蛛', type: 'special', hp: 1500, atkMin: 200, atkMax: 280, expMult: 2.6 },
    { id: 'm_ip4', name: '熔岩花妖', type: 'special', hp: 1750, atkMin: 200, atkMax: 280, expMult: 3.0 },
    { id: 'm_ib', name: '冰火雙頭龍', type: 'boss', hp: 10000, atkMin: 550, atkMax: 700, expMult: 10.0 }
  ],

  thunder_town: [
    { id: 'm_tw1', name: '雷鳴雜役', type: 'weak', hp: 800, atkMin: 160, atkMax: 240, expMult: 1.0 },
    { id: 'm_tw2', name: '雷鳴學徒', type: 'weak', hp: 800, atkMin: 160, atkMax: 240, expMult: 1.0 },
    { id: 'm_tm1', name: '雷鳴衛兵', type: 'medium', hp: 1600, atkMin: 240, atkMax: 350, expMult: 1.5 },
    { id: 'm_tm2', name: '雷鳴武士', type: 'medium', hp: 2000, atkMin: 240, atkMax: 350, expMult: 1.5 },
    { id: 'm_ts1', name: '雷鳴祭司', type: 'strong', hp: 3000, atkMin: 350, atkMax: 500, expMult: 2.5 },
    { id: 'm_ts2', name: '雷鳴將軍', type: 'strong', hp: 3500, atkMin: 350, atkMax: 500, expMult: 2.5 },
    { id: 'm_tp1', name: '雷牙狼', type: 'special', hp: 2000, atkMin: 280, atkMax: 380, expMult: 2.0 },
    { id: 'm_tp2', name: '電光鼠', type: 'special', hp: 2300, atkMin: 320, atkMax: 420, expMult: 2.3 },
    { id: 'm_tp3', name: '霹靂鷹', type: 'special', hp: 3000, atkMin: 350, atkMax: 500, expMult: 2.6 },
    { id: 'm_tp4', name: '雷霆蛇姬', type: 'special', hp: 3500, atkMin: 350, atkMax: 500, expMult: 3.0 },
    { id: 'm_tb', name: '雷霆萬鈞龍', type: 'boss', hp: 24000, atkMin: 1100, atkMax: 1400, expMult: 10.0 }
  ],

  gravity_island: [
    { id: 'm_gw1', name: '萬引苦工', type: 'weak', hp: 1500, atkMin: 300, atkMax: 450, expMult: 1.0 },
    { id: 'm_gw2', name: '萬引行僧', type: 'weak', hp: 1500, atkMin: 300, atkMax: 450, expMult: 1.0 },
    { id: 'm_gm1', name: '萬引守衛', type: 'medium', hp: 3000, atkMin: 450, atkMax: 600, expMult: 1.5 },
    { id: 'm_gm2', name: '萬引武者', type: 'medium', hp: 3750, atkMin: 450, atkMax: 600, expMult: 1.5 },
    { id: 'm_gs1', name: '萬引尊者', type: 'strong', hp: 5600, atkMin: 600, atkMax: 800, expMult: 2.5 },
    { id: 'm_gs2', name: '萬引霸主', type: 'strong', hp: 6500, atkMin: 600, atkMax: 800, expMult: 2.5 },
    { id: 'm_gp1', name: '重力熊', type: 'special', hp: 3750, atkMin: 500, atkMax: 650, expMult: 2.0 },
    { id: 'm_gp2', name: '浮石龜', type: 'special', hp: 4300, atkMin: 550, atkMax: 700, expMult: 2.3 },
    { id: 'm_gp3', name: '扭曲蛇', type: 'special', hp: 5600, atkMin: 600, atkMax: 800, expMult: 2.6 },
    { id: 'm_gp4', name: '引力蝶仙', type: 'special', hp: 6500, atkMin: 600, atkMax: 800, expMult: 3.0 },
    { id: 'm_gb', name: '萬引重力魔王', type: 'boss', hp: 45000, atkMin: 1800, atkMax: 2500, expMult: 10.0 }
  ]
};

// ============================================================
// 2. SKILLS — 7 weapons × 5 tiers × 2 skills = 70 total
//    id format: s_{cat}_{tier}_{num}  (tier 0-4)
//    CD: 0.7s for all (CONFIG.SKILL_CD)
//    MP: per tier (CONFIG.SKILL_TIER_MP)
// ============================================================
GAME_DATA.SKILLS = [
  // ────────────── BLADE (刀) ──────────────
  // Tier 0 — 一階
  { id: 's_blade_0_0', name: '切裂', cat: 'blade', tier: 0, mpCost: 5 },
  { id: 's_blade_0_1', name: '剁碎', cat: 'blade', tier: 0, mpCost: 5 },
  // Tier 1 — 二階
  { id: 's_blade_1_0', name: '橫切', cat: 'blade', tier: 1, mpCost: 8 },
  { id: 's_blade_1_1', name: '斜斬', cat: 'blade', tier: 1, mpCost: 8 },
  // Tier 2 — 三階
  { id: 's_blade_2_0', name: '毒霧斬', cat: 'blade', tier: 2, mpCost: 12 },
  { id: 's_blade_2_1', name: '鏽蝕切', cat: 'blade', tier: 2, mpCost: 12 },
  // Tier 3 — 四階
  { id: 's_blade_3_0', name: '糖衣毒斬', cat: 'blade', tier: 3, mpCost: 18 },
  { id: 's_blade_3_1', name: '機械亂切', cat: 'blade', tier: 3, mpCost: 18 },
  // Tier 4 — 五階  (A=糖衣森林, B=雷鎮)
  { id: 's_blade_4_0', name: '糖衣毒刃舞', cat: 'blade', tier: 4, mpCost: 25 },
  { id: 's_blade_4_1', name: '萬雷轟頂斬', cat: 'blade', tier: 4, mpCost: 25 },

  // ────────────── SWORD (劍) ──────────────
  { id: 's_sword_0_0', name: '穿刺', cat: 'sword', tier: 0, mpCost: 5 },
  { id: 's_sword_0_1', name: '橫斬', cat: 'sword', tier: 0, mpCost: 5 },
  { id: 's_sword_1_0', name: '直刺', cat: 'sword', tier: 1, mpCost: 8 },
  { id: 's_sword_1_1', name: '上刺', cat: 'sword', tier: 1, mpCost: 8 },
  { id: 's_sword_2_0', name: '冰雪刺', cat: 'sword', tier: 2, mpCost: 12 },
  { id: 's_sword_2_1', name: '烈焰刺', cat: 'sword', tier: 2, mpCost: 12 },
  { id: 's_sword_3_0', name: '極寒冰刺', cat: 'sword', tier: 3, mpCost: 18 },
  { id: 's_sword_3_1', name: '熔岩火刺', cat: 'sword', tier: 3, mpCost: 18 },
  // Tier 4 — (A=冰火極地湖, B=鏽色機械城)
  { id: 's_sword_4_0', name: '冰火雙重刺', cat: 'sword', tier: 4, mpCost: 25 },
  { id: 's_sword_4_1', name: '機械暴走刺', cat: 'sword', tier: 4, mpCost: 25 },

  // ────────────── HAMMER (槌) ──────────────
  { id: 's_hammer_0_0', name: '敲碎', cat: 'hammer', tier: 0, mpCost: 5 },
  { id: 's_hammer_0_1', name: '震裂', cat: 'hammer', tier: 0, mpCost: 5 },
  { id: 's_hammer_1_0', name: '重敲', cat: 'hammer', tier: 1, mpCost: 8 },
  { id: 's_hammer_1_1', name: '猛敲', cat: 'hammer', tier: 1, mpCost: 8 },
  { id: 's_hammer_2_0', name: '金屬錘', cat: 'hammer', tier: 2, mpCost: 12 },
  { id: 's_hammer_2_1', name: '閃電槌', cat: 'hammer', tier: 2, mpCost: 12 },
  { id: 's_hammer_3_0', name: '生鏽重錘', cat: 'hammer', tier: 3, mpCost: 18 },
  { id: 's_hammer_3_1', name: '雷霆萬鈞', cat: 'hammer', tier: 3, mpCost: 18 },
  // Tier 4 — (A=鏽色機械城, B=糖衣森林)
  { id: 's_hammer_4_0', name: '金屬崩塌錘', cat: 'hammer', tier: 4, mpCost: 25 },
  { id: 's_hammer_4_1', name: '糖衣巨錘落', cat: 'hammer', tier: 4, mpCost: 25 },

  // ────────────── WHIP (鞭) ──────────────
  { id: 's_whip_0_0', name: '抽裂', cat: 'whip', tier: 0, mpCost: 5 },
  { id: 's_whip_0_1', name: '纏勒', cat: 'whip', tier: 0, mpCost: 5 },
  { id: 's_whip_1_0', name: '鞭打', cat: 'whip', tier: 1, mpCost: 8 },
  { id: 's_whip_1_1', name: '緊勒', cat: 'whip', tier: 1, mpCost: 8 },
  { id: 's_whip_2_0', name: '甜蜜纏', cat: 'whip', tier: 2, mpCost: 12 },
  { id: 's_whip_2_1', name: '鐵索鞭', cat: 'whip', tier: 2, mpCost: 12 },
  { id: 's_whip_3_0', name: '蜂蜜纏繞', cat: 'whip', tier: 3, mpCost: 18 },
  { id: 's_whip_3_1', name: '金屬鎖鏈', cat: 'whip', tier: 3, mpCost: 18 },
  // Tier 4 — (A=重力島, B=雷鎮)
  { id: 's_whip_4_0', name: '重力拘束鞭', cat: 'whip', tier: 4, mpCost: 25 },
  { id: 's_whip_4_1', name: '雷霆萬鈞鞭', cat: 'whip', tier: 4, mpCost: 25 },

  // ────────────── STAFF (棍) ──────────────
  { id: 's_staff_0_0', name: '橫掃', cat: 'staff', tier: 0, mpCost: 5 },
  { id: 's_staff_0_1', name: '直搗', cat: 'staff', tier: 0, mpCost: 5 },
  { id: 's_staff_1_0', name: '橫掃', cat: 'staff', tier: 1, mpCost: 8 },
  { id: 's_staff_1_1', name: '前突', cat: 'staff', tier: 1, mpCost: 8 },
  { id: 's_staff_2_0', name: '冰霜棍', cat: 'staff', tier: 2, mpCost: 12 },
  { id: 's_staff_2_1', name: '火焰棍', cat: 'staff', tier: 2, mpCost: 12 },
  { id: 's_staff_3_0', name: '極寒冰棍', cat: 'staff', tier: 3, mpCost: 18 },
  { id: 's_staff_3_1', name: '烈焰棍擊', cat: 'staff', tier: 3, mpCost: 18 },
  // Tier 4 — (A=冰火極地湖, B=重力島)
  { id: 's_staff_4_0', name: '冰火極地棍', cat: 'staff', tier: 4, mpCost: 25 },
  { id: 's_staff_4_1', name: '重力壓碎棍', cat: 'staff', tier: 4, mpCost: 25 },

  // ────────────── BOW (弓) ──────────────
  { id: 's_bow_0_0', name: '射穿', cat: 'bow', tier: 0, mpCost: 5 },
  { id: 's_bow_0_1', name: '連發', cat: 'bow', tier: 0, mpCost: 5 },
  { id: 's_bow_1_0', name: '拉弓', cat: 'bow', tier: 1, mpCost: 8 },
  { id: 's_bow_1_1', name: '急射', cat: 'bow', tier: 1, mpCost: 8 },
  { id: 's_bow_2_0', name: '閃電箭', cat: 'bow', tier: 2, mpCost: 12 },
  { id: 's_bow_2_1', name: '毒糖果', cat: 'bow', tier: 2, mpCost: 12 },
  { id: 's_bow_3_0', name: '雷霆貫穿', cat: 'bow', tier: 3, mpCost: 18 },
  { id: 's_bow_3_1', name: '甜蜜炸彈', cat: 'bow', tier: 3, mpCost: 18 },
  // Tier 4 — (A=糖衣森林, B=雷鎮)
  { id: 's_bow_4_0', name: '甜蜜毒彈雨', cat: 'bow', tier: 4, mpCost: 25 },
  { id: 's_bow_4_1', name: '萬雷貫穿弓', cat: 'bow', tier: 4, mpCost: 25 },

  // ────────────── THROWING (暗器) ──────────────
  { id: 's_throwing_0_0', name: '投擲', cat: 'throwing', tier: 0, mpCost: 5 },
  { id: 's_throwing_0_1', name: '散布', cat: 'throwing', tier: 0, mpCost: 5 },
  { id: 's_throwing_1_0', name: '快投', cat: 'throwing', tier: 1, mpCost: 8 },
  { id: 's_throwing_1_1', name: '散投', cat: 'throwing', tier: 1, mpCost: 8 },
  { id: 's_throwing_2_0', name: '金屬鏢', cat: 'throwing', tier: 2, mpCost: 12 },
  { id: 's_throwing_2_1', name: '烈焰針', cat: 'throwing', tier: 2, mpCost: 12 },
  { id: 's_throwing_3_0', name: '生鏽鐵鏢', cat: 'throwing', tier: 3, mpCost: 18 },
  { id: 's_throwing_3_1', name: '烈焰針雨', cat: 'throwing', tier: 3, mpCost: 18 },
  // Tier 4 — (A=鏽色機械城, B=重力島)
  { id: 's_throwing_4_0', name: '機械毀滅陣', cat: 'throwing', tier: 4, mpCost: 25 },
  { id: 's_throwing_4_1', name: '重力萬鈞墜', cat: 'throwing', tier: 4, mpCost: 25 }
];

// Quick lookup: skill by id
GAME_DATA.SKILL_MAP = {};
GAME_DATA.SKILLS.forEach(function(s) { GAME_DATA.SKILL_MAP[s.id] = s; });

// ============================================================
// 3. DROP TABLES — per monster id
//    Each drop entry: { type, rate, ... }
//    type: 'gold' | 'skill_book' | 'equip' | 'scroll' | 'bless' | 'curse'
//    For 'skill_book': { cat, tier } — random skill from that cat+tier
//    For 'equip': { tier } — random weapon/armor from that tier
// ============================================================
GAME_DATA.DROP_TABLES = {

  // ──────── SUGAR FOREST ────────
  sugar_forest: {
    m_sw1: { // 糖果工蟲 (weak)
      guaranteed: [{ type: 'gold', min: 5, max: 10 }],
      drops: [
        { type: 'skill_book', cat: 'blade', tier: 0, rate: 0.05 },
        { type: 'skill_book', cat: 'sword', tier: 0, rate: 0.03 },
        { type: 'equip', tier: 't_sugar', rate: 0.03 }
      ]
    },
    m_sw2: { // 糖果兵蟲 (weak)
      guaranteed: [{ type: 'gold', min: 5, max: 10 }],
      drops: [
        { type: 'skill_book', cat: 'hammer', tier: 0, rate: 0.04 },
        { type: 'skill_book', cat: 'staff', tier: 0, rate: 0.04 },
        { type: 'skill_book', cat: 'bow', tier: 0, rate: 0.02 },
        { type: 'equip', tier: 't_sugar', rate: 0.03 }
      ]
    },
    m_sm1: { // 糖果侍者 (medium)
      guaranteed: [{ type: 'gold', min: 10, max: 20 }],
      drops: [
        { type: 'skill_book', cat: 'whip', tier: 0, rate: 0.05 },
        { type: 'skill_book', cat: 'throwing', tier: 0, rate: 0.05 },
        { type: 'equip', tier: 't_sugar', slot: 'armor', rate: 0.05 },
        { type: 'scroll', rate: 0.01 }
      ]
    },
    m_sm2: { // 糖果護衛 (medium)
      guaranteed: [{ type: 'gold', min: 15, max: 25 }],
      drops: [
        { type: 'skill_book', cat: 'any', tier: 0, rate: 0.08 },
        { type: 'skill_book', cat: 'blade', tier: 1, rate: 0.01 },
        { type: 'equip', tier: 't_sugar', slot: 'armor', rate: 0.05 },
        { type: 'scroll', rate: 0.02 }
      ]
    },
    m_ss1: { // 糖果將軍 (strong)
      guaranteed: [{ type: 'gold', min: 20, max: 40 }],
      drops: [
        { type: 'skill_book', cat: 'any', tier: 1, rate: 0.05 },
        { type: 'skill_book', cat: 'sword', tier: 2, rate: 0.005 },
        { type: 'skill_book', cat: 'blade', tier: 2, rate: 0.005 },
        { type: 'skill_book', cat: 'hammer', tier: 2, rate: 0.005 },
        { type: 'scroll', rate: 0.03 },
        { type: 'equip', tier: 't_rust', rate: 0.00001 }
      ]
    },
    m_ss2: { // 糖果領主 (strong)
      guaranteed: [{ type: 'gold', min: 30, max: 50 }],
      drops: [
        { type: 'skill_book', cat: 'any', tier: 1, rate: 0.05 },
        { type: 'skill_book', cat: 'whip', tier: 2, rate: 0.007 },
        { type: 'skill_book', cat: 'staff', tier: 2, rate: 0.007 },
        { type: 'skill_book', cat: 'bow', tier: 2, rate: 0.007 },
        { type: 'skill_book', cat: 'throwing', tier: 2, rate: 0.007 },
        { type: 'scroll', rate: 0.05 },
        { type: 'equip', tier: 't_rust', rate: 0.0001 }
      ]
    },
    m_sp1: { // 蜜糖蝸牛 (special)
      guaranteed: [{ type: 'gold', min: 15, max: 25 }],
      drops: [
        { type: 'scroll', rate: 0.05 },
        { type: 'equip', tier: 't_sugar', slot: 'armor', rate: 0.03 }
      ]
    },
    m_sp2: { // 花色毒蛾 (special)
      guaranteed: [{ type: 'gold', min: 15, max: 25 }],
      drops: [
        { type: 'skill_book', cat: 'blade', tier: 2, rate: 0.005 },
        { type: 'skill_book', cat: 'sword', tier: 2, rate: 0.005 },
        { type: 'scroll', rate: 0.03 },
        { type: 'equip', tier: 't_sugar', slot: 'armor', rate: 0.03 }
      ]
    },
    m_sp3: { // 糖衣狼 (special)
      guaranteed: [{ type: 'gold', min: 30, max: 50 }],
      drops: [
        { type: 'skill_book', cat: 'hammer', tier: 2, rate: 0.005 },
        { type: 'skill_book', cat: 'whip', tier: 2, rate: 0.005 },
        { type: 'skill_book', cat: 'bow', tier: 2, rate: 0.005 },
        { type: 'scroll', rate: 0.05 },
        { type: 'equip', tier: 't_rust', rate: 0.0001 }
      ]
    },
    m_sp4: { // 七彩蝶妖 (special)
      guaranteed: [{ type: 'gold', min: 40, max: 60 }],
      drops: [
        { type: 'skill_book', cat: 'any', tier: 2, rate: 0.03 },
        { type: 'skill_book', cat: 'any', tier: 3, rate: 0.001 },
        { type: 'scroll', rate: 0.05 },
        { type: 'equip', tier: 't_rust', slot: 'armor', rate: 0.03 }
      ]
    },
    m_sb: { // ★變異糖果王 (boss)
      guaranteed: [{ type: 'gold', min: 100, max: 200 }],
      drops: [
        { type: 'equip', tier: 't_rust', slot: 'weapon', rate: 0.50 },
        { type: 'skill_book', cat: 'any', tier: 2, rate: 1.0 },
        { type: 'skill_book', cat: 'any', tier: 3, rate: 0.15 },
        { type: 'skill_book', cat: 'any', tier: 4, rate: 0.00001 },
        { type: 'bless', rate: 0.02 },
        { type: 'curse', rate: 0.02 }
      ]
    }
  },

  // ──────── RUST MACHINE CITY ────────
  rust_machine: {
    m_rw1: { // 鐵門奴才 (weak)
      guaranteed: [{ type: 'gold', min: 15, max: 30 }],
      drops: [
        { type: 'skill_book', cat: 'hammer', tier: 0, rate: 0.05 },
        { type: 'skill_book', cat: 'whip', tier: 0, rate: 0.03 },
        { type: 'equip', tier: 't_sugar', rate: 0.03 },
        { type: 'equip', tier: 't_rust', rate: 0.005 }
      ]
    },
    m_rw2: { // 鐵門丫鬟 (weak)
      guaranteed: [{ type: 'gold', min: 15, max: 30 }],
      drops: [
        { type: 'skill_book', cat: 'bow', tier: 0, rate: 0.05 },
        { type: 'skill_book', cat: 'throwing', tier: 0, rate: 0.03 },
        { type: 'equip', tier: 't_sugar', rate: 0.03 },
        { type: 'equip', tier: 't_rust', rate: 0.005 }
      ]
    },
    m_rm1: { // 鐵門管家 (medium)
      guaranteed: [{ type: 'gold', min: 25, max: 45 }],
      drops: [
        { type: 'skill_book', cat: 'sword', tier: 0, rate: 0.06 },
        { type: 'skill_book', cat: 'staff', tier: 0, rate: 0.06 },
        { type: 'equip', tier: 't_sugar', slot: 'armor', rate: 0.04 },
        { type: 'equip', tier: 't_rust', rate: 0.01 },
        { type: 'scroll', rate: 0.02 }
      ]
    },
    m_rm2: { // 鐵門車夫 (medium)
      guaranteed: [{ type: 'gold', min: 25, max: 50 }],
      drops: [
        { type: 'skill_book', cat: 'blade', tier: 0, rate: 0.06 },
        { type: 'skill_book', cat: 'any', tier: 0, rate: 0.08 },
        { type: 'equip', tier: 't_rust', rate: 0.01 },
        { type: 'scroll', rate: 0.03 }
      ]
    },
    m_rs1: { // 鐵門教頭 (strong)
      guaranteed: [{ type: 'gold', min: 40, max: 70 }],
      drops: [
        { type: 'skill_book', cat: 'any', tier: 1, rate: 0.06 },
        { type: 'skill_book', cat: 'sword', tier: 2, rate: 0.008 },
        { type: 'skill_book', cat: 'hammer', tier: 2, rate: 0.008 },
        { type: 'scroll', rate: 0.04 },
        { type: 'equip', tier: 't_rust', rate: 0.0001 },
        { type: 'equip', tier: 't_arctic', rate: 0.00001 }
      ]
    },
    m_rs2: { // 鐵門宗師 (strong)
      guaranteed: [{ type: 'gold', min: 50, max: 80 }],
      drops: [
        { type: 'skill_book', cat: 'any', tier: 1, rate: 0.06 },
        { type: 'skill_book', cat: 'blade', tier: 2, rate: 0.008 },
        { type: 'skill_book', cat: 'throwing', tier: 2, rate: 0.008 },
        { type: 'scroll', rate: 0.05 },
        { type: 'equip', tier: 't_rust', rate: 0.0002 },
        { type: 'equip', tier: 't_arctic', rate: 0.00001 }
      ]
    },
    m_rp1: { // 鐵齒虎 (special)
      guaranteed: [{ type: 'gold', min: 30, max: 55 }],
      drops: [
        { type: 'scroll', rate: 0.05 },
        { type: 'equip', tier: 't_rust', rate: 0.03 },
        { type: 'skill_book', cat: 'hammer', tier: 1, rate: 0.02 }
      ]
    },
    m_rp2: { // 鋼背駝公 (special)
      guaranteed: [{ type: 'gold', min: 35, max: 60 }],
      drops: [
        { type: 'scroll', rate: 0.05 },
        { type: 'equip', tier: 't_rust', slot: 'armor', rate: 0.03 },
        { type: 'skill_book', cat: 'whip', tier: 1, rate: 0.02 }
      ]
    },
    m_rp3: { // 十臂鐵蛛 (special)
      guaranteed: [{ type: 'gold', min: 50, max: 80 }],
      drops: [
        { type: 'scroll', rate: 0.06 },
        { type: 'equip', tier: 't_rust', rate: 0.04 },
        { type: 'skill_book', cat: 'any', tier: 2, rate: 0.02 },
        { type: 'equip', tier: 't_arctic', rate: 0.0001 }
      ]
    },
    m_rp4: { // 鐵扇花娘 (special)
      guaranteed: [{ type: 'gold', min: 55, max: 85 }],
      drops: [
        { type: 'scroll', rate: 0.06 },
        { type: 'skill_book', cat: 'any', tier: 2, rate: 0.03 },
        { type: 'skill_book', cat: 'any', tier: 3, rate: 0.001 },
        { type: 'equip', tier: 't_rust', slot: 'armor', rate: 0.04 },
        { type: 'equip', tier: 't_arctic', rate: 0.0002 }
      ]
    },
    m_rb: { // ★機械暴走蛛 (boss)
      guaranteed: [{ type: 'gold', min: 200, max: 400 }],
      drops: [
        { type: 'equip', tier: 't_arctic', slot: 'weapon', rate: 0.50 },
        { type: 'skill_book', cat: 'any', tier: 2, rate: 1.0 },
        { type: 'skill_book', cat: 'any', tier: 3, rate: 0.15 },
        { type: 'skill_book', cat: 'any', tier: 4, rate: 0.00001 },
        { type: 'bless', rate: 0.02 },
        { type: 'curse', rate: 0.02 }
      ]
    }
  },

  // ──────── ICE FIRE LAKE ────────
  ice_fire_lake: {
    m_iw1: { // 極地僕役 (weak)
      guaranteed: [{ type: 'gold', min: 30, max: 60 }],
      drops: [
        { type: 'skill_book', cat: 'sword', tier: 0, rate: 0.06 },
        { type: 'skill_book', cat: 'blade', tier: 0, rate: 0.04 },
        { type: 'equip', tier: 't_rust', rate: 0.03 },
        { type: 'equip', tier: 't_arctic', rate: 0.005 }
      ]
    },
    m_iw2: { // 極地侍僧 (weak)
      guaranteed: [{ type: 'gold', min: 30, max: 60 }],
      drops: [
        { type: 'skill_book', cat: 'staff', tier: 0, rate: 0.06 },
        { type: 'skill_book', cat: 'bow', tier: 0, rate: 0.04 },
        { type: 'equip', tier: 't_rust', rate: 0.03 },
        { type: 'equip', tier: 't_arctic', rate: 0.005 }
      ]
    },
    m_im1: { // 極地護衛 (medium)
      guaranteed: [{ type: 'gold', min: 50, max: 80 }],
      drops: [
        { type: 'skill_book', cat: 'whip', tier: 0, rate: 0.07 },
        { type: 'skill_book', cat: 'throwing', tier: 0, rate: 0.07 },
        { type: 'equip', tier: 't_rust', slot: 'armor', rate: 0.04 },
        { type: 'equip', tier: 't_arctic', rate: 0.01 },
        { type: 'scroll', rate: 0.03 }
      ]
    },
    m_im2: { // 極地騎士 (medium)
      guaranteed: [{ type: 'gold', min: 55, max: 85 }],
      drops: [
        { type: 'skill_book', cat: 'hammer', tier: 0, rate: 0.07 },
        { type: 'skill_book', cat: 'any', tier: 0, rate: 0.10 },
        { type: 'equip', tier: 't_arctic', rate: 0.01 },
        { type: 'scroll', rate: 0.04 }
      ]
    },
    m_is1: { // 極地賢者 (strong)
      guaranteed: [{ type: 'gold', min: 80, max: 120 }],
      drops: [
        { type: 'skill_book', cat: 'any', tier: 1, rate: 0.07 },
        { type: 'skill_book', cat: 'sword', tier: 2, rate: 0.01 },
        { type: 'skill_book', cat: 'staff', tier: 2, rate: 0.01 },
        { type: 'scroll', rate: 0.05 },
        { type: 'equip', tier: 't_arctic', rate: 0.0001 },
        { type: 'equip', tier: 't_thunder', rate: 0.00001 }
      ]
    },
    m_is2: { // 極地主宰 (strong)
      guaranteed: [{ type: 'gold', min: 90, max: 120 }],
      drops: [
        { type: 'skill_book', cat: 'any', tier: 1, rate: 0.07 },
        { type: 'skill_book', cat: 'whip', tier: 2, rate: 0.01 },
        { type: 'skill_book', cat: 'hammer', tier: 2, rate: 0.01 },
        { type: 'scroll', rate: 0.06 },
        { type: 'equip', tier: 't_arctic', rate: 0.0002 },
        { type: 'equip', tier: 't_thunder', rate: 0.00001 }
      ]
    },
    m_ip1: { // 霜牙虎 (special)
      guaranteed: [{ type: 'gold', min: 60, max: 90 }],
      drops: [
        { type: 'scroll', rate: 0.06 },
        { type: 'equip', tier: 't_arctic', rate: 0.03 },
        { type: 'skill_book', cat: 'sword', tier: 1, rate: 0.025 }
      ]
    },
    m_ip2: { // 焰羽鳳 (special)
      guaranteed: [{ type: 'gold', min: 65, max: 95 }],
      drops: [
        { type: 'scroll', rate: 0.06 },
        { type: 'equip', tier: 't_arctic', slot: 'armor', rate: 0.03 },
        { type: 'skill_book', cat: 'staff', tier: 1, rate: 0.025 }
      ]
    },
    m_ip3: { // 冰晶蛛 (special)
      guaranteed: [{ type: 'gold', min: 80, max: 120 }],
      drops: [
        { type: 'scroll', rate: 0.07 },
        { type: 'equip', tier: 't_arctic', rate: 0.04 },
        { type: 'skill_book', cat: 'any', tier: 2, rate: 0.025 },
        { type: 'equip', tier: 't_thunder', rate: 0.0002 }
      ]
    },
    m_ip4: { // 熔岩花妖 (special)
      guaranteed: [{ type: 'gold', min: 90, max: 120 }],
      drops: [
        { type: 'scroll', rate: 0.07 },
        { type: 'skill_book', cat: 'any', tier: 2, rate: 0.03 },
        { type: 'skill_book', cat: 'any', tier: 3, rate: 0.001 },
        { type: 'equip', tier: 't_arctic', slot: 'armor', rate: 0.04 },
        { type: 'equip', tier: 't_thunder', rate: 0.0003 }
      ]
    },
    m_ib: { // ★冰火雙頭龍 (boss)
      guaranteed: [{ type: 'gold', min: 400, max: 800 }],
      drops: [
        { type: 'equip', tier: 't_thunder', slot: 'weapon', rate: 0.50 },
        { type: 'skill_book', cat: 'any', tier: 2, rate: 1.0 },
        { type: 'skill_book', cat: 'any', tier: 3, rate: 0.15 },
        { type: 'skill_book', cat: 'any', tier: 4, rate: 0.00001 },
        { type: 'bless', rate: 0.02 },
        { type: 'curse', rate: 0.02 }
      ]
    }
  },

  // ──────── THUNDER TOWN ────────
  thunder_town: {
    m_tw1: { // 雷鳴雜役 (weak)
      guaranteed: [{ type: 'gold', min: 60, max: 120 }],
      drops: [
        { type: 'skill_book', cat: 'blade', tier: 0, rate: 0.07 },
        { type: 'skill_book', cat: 'whip', tier: 0, rate: 0.05 },
        { type: 'equip', tier: 't_arctic', rate: 0.03 },
        { type: 'equip', tier: 't_thunder', rate: 0.005 }
      ]
    },
    m_tw2: { // 雷鳴學徒 (weak)
      guaranteed: [{ type: 'gold', min: 60, max: 120 }],
      drops: [
        { type: 'skill_book', cat: 'bow', tier: 0, rate: 0.07 },
        { type: 'skill_book', cat: 'throwing', tier: 0, rate: 0.05 },
        { type: 'equip', tier: 't_arctic', rate: 0.03 },
        { type: 'equip', tier: 't_thunder', rate: 0.005 }
      ]
    },
    m_tm1: { // 雷鳴衛兵 (medium)
      guaranteed: [{ type: 'gold', min: 80, max: 140 }],
      drops: [
        { type: 'skill_book', cat: 'sword', tier: 0, rate: 0.08 },
        { type: 'skill_book', cat: 'hammer', tier: 0, rate: 0.08 },
        { type: 'equip', tier: 't_arctic', slot: 'armor', rate: 0.04 },
        { type: 'equip', tier: 't_thunder', rate: 0.01 },
        { type: 'scroll', rate: 0.04 }
      ]
    },
    m_tm2: { // 雷鳴武士 (medium)
      guaranteed: [{ type: 'gold', min: 90, max: 150 }],
      drops: [
        { type: 'skill_book', cat: 'staff', tier: 0, rate: 0.08 },
        { type: 'skill_book', cat: 'any', tier: 0, rate: 0.12 },
        { type: 'equip', tier: 't_thunder', rate: 0.01 },
        { type: 'scroll', rate: 0.05 }
      ]
    },
    m_ts1: { // 雷鳴祭司 (strong)
      guaranteed: [{ type: 'gold', min: 120, max: 170 }],
      drops: [
        { type: 'skill_book', cat: 'any', tier: 1, rate: 0.08 },
        { type: 'skill_book', cat: 'blade', tier: 2, rate: 0.012 },
        { type: 'skill_book', cat: 'whip', tier: 2, rate: 0.012 },
        { type: 'scroll', rate: 0.06 },
        { type: 'equip', tier: 't_thunder', rate: 0.0001 },
        { type: 'equip', tier: 't_gravity', rate: 0.00001 }
      ]
    },
    m_ts2: { // 雷鳴將軍 (strong)
      guaranteed: [{ type: 'gold', min: 130, max: 180 }],
      drops: [
        { type: 'skill_book', cat: 'any', tier: 1, rate: 0.08 },
        { type: 'skill_book', cat: 'bow', tier: 2, rate: 0.012 },
        { type: 'skill_book', cat: 'throwing', tier: 2, rate: 0.012 },
        { type: 'scroll', rate: 0.07 },
        { type: 'equip', tier: 't_thunder', rate: 0.0002 },
        { type: 'equip', tier: 't_gravity', rate: 0.00001 }
      ]
    },
    m_tp1: { // 雷牙狼 (special)
      guaranteed: [{ type: 'gold', min: 100, max: 150 }],
      drops: [
        { type: 'scroll', rate: 0.07 },
        { type: 'equip', tier: 't_thunder', rate: 0.03 },
        { type: 'skill_book', cat: 'blade', tier: 1, rate: 0.03 }
      ]
    },
    m_tp2: { // 電光鼠 (special)
      guaranteed: [{ type: 'gold', min: 110, max: 160 }],
      drops: [
        { type: 'scroll', rate: 0.07 },
        { type: 'equip', tier: 't_thunder', slot: 'armor', rate: 0.03 },
        { type: 'skill_book', cat: 'bow', tier: 1, rate: 0.03 }
      ]
    },
    m_tp3: { // 霹靂鷹 (special)
      guaranteed: [{ type: 'gold', min: 130, max: 180 }],
      drops: [
        { type: 'scroll', rate: 0.08 },
        { type: 'equip', tier: 't_thunder', rate: 0.04 },
        { type: 'skill_book', cat: 'any', tier: 2, rate: 0.03 },
        { type: 'equip', tier: 't_gravity', rate: 0.0003 }
      ]
    },
    m_tp4: { // 雷霆蛇姬 (special)
      guaranteed: [{ type: 'gold', min: 140, max: 180 }],
      drops: [
        { type: 'scroll', rate: 0.08 },
        { type: 'skill_book', cat: 'any', tier: 2, rate: 0.04 },
        { type: 'skill_book', cat: 'any', tier: 3, rate: 0.001 },
        { type: 'equip', tier: 't_thunder', slot: 'armor', rate: 0.04 },
        { type: 'equip', tier: 't_gravity', rate: 0.0004 }
      ]
    },
    m_tb: { // ★雷霆萬鈞龍 (boss)
      guaranteed: [{ type: 'gold', min: 600, max: 1200 }],
      drops: [
        { type: 'equip', tier: 't_gravity', slot: 'weapon', rate: 0.50 },
        { type: 'skill_book', cat: 'any', tier: 2, rate: 1.0 },
        { type: 'skill_book', cat: 'any', tier: 3, rate: 0.15 },
        { type: 'skill_book', cat: 'any', tier: 4, rate: 0.00001 },
        { type: 'bless', rate: 0.02 },
        { type: 'curse', rate: 0.02 }
      ]
    }
  },

  // ──────── GRAVITY ISLAND ────────
  gravity_island: {
    m_gw1: { // 萬引苦工 (weak)
      guaranteed: [{ type: 'gold', min: 100, max: 200 }],
      drops: [
        { type: 'skill_book', cat: 'sword', tier: 0, rate: 0.08 },
        { type: 'skill_book', cat: 'hammer', tier: 0, rate: 0.06 },
        { type: 'equip', tier: 't_thunder', rate: 0.03 },
        { type: 'equip', tier: 't_gravity', rate: 0.005 }
      ]
    },
    m_gw2: { // 萬引行僧 (weak)
      guaranteed: [{ type: 'gold', min: 100, max: 200 }],
      drops: [
        { type: 'skill_book', cat: 'whip', tier: 0, rate: 0.08 },
        { type: 'skill_book', cat: 'staff', tier: 0, rate: 0.06 },
        { type: 'equip', tier: 't_thunder', rate: 0.03 },
        { type: 'equip', tier: 't_gravity', rate: 0.005 }
      ]
    },
    m_gm1: { // 萬引守衛 (medium)
      guaranteed: [{ type: 'gold', min: 150, max: 240 }],
      drops: [
        { type: 'skill_book', cat: 'blade', tier: 0, rate: 0.09 },
        { type: 'skill_book', cat: 'throwing', tier: 0, rate: 0.09 },
        { type: 'equip', tier: 't_thunder', slot: 'armor', rate: 0.04 },
        { type: 'equip', tier: 't_gravity', rate: 0.01 },
        { type: 'scroll', rate: 0.05 }
      ]
    },
    m_gm2: { // 萬引武者 (medium)
      guaranteed: [{ type: 'gold', min: 170, max: 250 }],
      drops: [
        { type: 'skill_book', cat: 'bow', tier: 0, rate: 0.09 },
        { type: 'skill_book', cat: 'any', tier: 0, rate: 0.12 },
        { type: 'equip', tier: 't_gravity', rate: 0.01 },
        { type: 'scroll', rate: 0.06 }
      ]
    },
    m_gs1: { // 萬引尊者 (strong)
      guaranteed: [{ type: 'gold', min: 200, max: 320 }],
      drops: [
        { type: 'skill_book', cat: 'any', tier: 1, rate: 0.09 },
        { type: 'skill_book', cat: 'sword', tier: 2, rate: 0.015 },
        { type: 'skill_book', cat: 'whip', tier: 2, rate: 0.015 },
        { type: 'scroll', rate: 0.07 },
        { type: 'equip', tier: 't_gravity', rate: 0.0002 }
      ]
    },
    m_gs2: { // 萬引霸主 (strong)
      guaranteed: [{ type: 'gold', min: 230, max: 350 }],
      drops: [
        { type: 'skill_book', cat: 'any', tier: 1, rate: 0.09 },
        { type: 'skill_book', cat: 'hammer', tier: 2, rate: 0.015 },
        { type: 'skill_book', cat: 'bow', tier: 2, rate: 0.015 },
        { type: 'scroll', rate: 0.08 },
        { type: 'equip', tier: 't_gravity', rate: 0.0003 }
      ]
    },
    m_gp1: { // 重力熊 (special)
      guaranteed: [{ type: 'gold', min: 150, max: 250 }],
      drops: [
        { type: 'scroll', rate: 0.08 },
        { type: 'equip', tier: 't_gravity', rate: 0.04 },
        { type: 'skill_book', cat: 'sword', tier: 1, rate: 0.035 }
      ]
    },
    m_gp2: { // 浮石龜 (special)
      guaranteed: [{ type: 'gold', min: 170, max: 270 }],
      drops: [
        { type: 'scroll', rate: 0.08 },
        { type: 'equip', tier: 't_gravity', slot: 'armor', rate: 0.04 },
        { type: 'skill_book', cat: 'hammer', tier: 1, rate: 0.035 }
      ]
    },
    m_gp3: { // 扭曲蛇 (special)
      guaranteed: [{ type: 'gold', min: 200, max: 320 }],
      drops: [
        { type: 'scroll', rate: 0.09 },
        { type: 'equip', tier: 't_gravity', rate: 0.05 },
        { type: 'skill_book', cat: 'any', tier: 2, rate: 0.035 },
        { type: 'equip', tier: 't_gravity', rate: 0.0005 }
      ]
    },
    m_gp4: { // 引力蝶仙 (special)
      guaranteed: [{ type: 'gold', min: 230, max: 350 }],
      drops: [
        { type: 'scroll', rate: 0.09 },
        { type: 'skill_book', cat: 'any', tier: 2, rate: 0.04 },
        { type: 'skill_book', cat: 'any', tier: 3, rate: 0.002 },
        { type: 'equip', tier: 't_gravity', slot: 'armor', rate: 0.05 },
        { type: 'equip', tier: 't_gravity', rate: 0.0006 }
      ]
    },
    m_gb: { // ★萬引重力魔王 (boss)
      guaranteed: [{ type: 'gold', min: 1000, max: 2000 }],
      drops: [
        { type: 'equip', tier: 't_gravity', slot: 'weapon', rate: 0.50 },
        { type: 'skill_book', cat: 'any', tier: 2, rate: 1.0 },
        { type: 'skill_book', cat: 'any', tier: 3, rate: 0.20 },
        { type: 'skill_book', cat: 'any', tier: 4, rate: 0.00001 },
        { type: 'bless', rate: 0.03 },
        { type: 'curse', rate: 0.03 }
      ]
    }
  }
};

// ============================================================
// 4. STAGE CONFIGURATION
//    Which monsters appear in which stages per map
//    stage 10 = boss stage (BOSS_STAGE from CONFIG)
// ============================================================
GAME_DATA.STAGE_CONFIG = {
  sugar_forest: {
    1:  ['m_sw1', 'm_sw2'],
    2:  ['m_sw1', 'm_sw2', 'm_sm1'],
    3:  ['m_sw1', 'm_sm1', 'm_sm2'],
    4:  ['m_sm1', 'm_sm2', 'm_sp1'],
    5:  ['m_sm1', 'm_sm2', 'm_ss1', 'm_sp1'],
    6:  ['m_sm2', 'm_ss1', 'm_ss2', 'm_sp2'],
    7:  ['m_ss1', 'm_ss2', 'm_sp2', 'm_sp3'],
    8:  ['m_ss1', 'm_ss2', 'm_sp3', 'm_sp4'],
    9:  ['m_ss2', 'm_sp3', 'm_sp4'],
    10: ['m_sb']
  },
  rust_machine: {
    1:  ['m_rw1', 'm_rw2'],
    2:  ['m_rw1', 'm_rw2', 'm_rm1'],
    3:  ['m_rw1', 'm_rm1', 'm_rm2'],
    4:  ['m_rm1', 'm_rm2', 'm_rp1'],
    5:  ['m_rm1', 'm_rm2', 'm_rs1', 'm_rp1'],
    6:  ['m_rm2', 'm_rs1', 'm_rs2', 'm_rp2'],
    7:  ['m_rs1', 'm_rs2', 'm_rp2', 'm_rp3'],
    8:  ['m_rs1', 'm_rs2', 'm_rp3', 'm_rp4'],
    9:  ['m_rs2', 'm_rp3', 'm_rp4'],
    10: ['m_rb']
  },
  ice_fire_lake: {
    1:  ['m_iw1', 'm_iw2'],
    2:  ['m_iw1', 'm_iw2', 'm_im1'],
    3:  ['m_iw1', 'm_im1', 'm_im2'],
    4:  ['m_im1', 'm_im2', 'm_ip1'],
    5:  ['m_im1', 'm_im2', 'm_is1', 'm_ip1'],
    6:  ['m_im2', 'm_is1', 'm_is2', 'm_ip2'],
    7:  ['m_is1', 'm_is2', 'm_ip2', 'm_ip3'],
    8:  ['m_is1', 'm_is2', 'm_ip3', 'm_ip4'],
    9:  ['m_is2', 'm_ip3', 'm_ip4'],
    10: ['m_ib']
  },
  thunder_town: {
    1:  ['m_tw1', 'm_tw2'],
    2:  ['m_tw1', 'm_tw2', 'm_tm1'],
    3:  ['m_tw1', 'm_tm1', 'm_tm2'],
    4:  ['m_tm1', 'm_tm2', 'm_tp1'],
    5:  ['m_tm1', 'm_tm2', 'm_ts1', 'm_tp1'],
    6:  ['m_tm2', 'm_ts1', 'm_ts2', 'm_tp2'],
    7:  ['m_ts1', 'm_ts2', 'm_tp2', 'm_tp3'],
    8:  ['m_ts1', 'm_ts2', 'm_tp3', 'm_tp4'],
    9:  ['m_ts2', 'm_tp3', 'm_tp4'],
    10: ['m_tb']
  },
  gravity_island: {
    1:  ['m_gw1', 'm_gw2'],
    2:  ['m_gw1', 'm_gw2', 'm_gm1'],
    3:  ['m_gw1', 'm_gm1', 'm_gm2'],
    4:  ['m_gm1', 'm_gm2', 'm_gp1'],
    5:  ['m_gm1', 'm_gm2', 'm_gs1', 'm_gp1'],
    6:  ['m_gm2', 'm_gs1', 'm_gs2', 'm_gp2'],
    7:  ['m_gs1', 'm_gs2', 'm_gp2', 'm_gp3'],
    8:  ['m_gs1', 'm_gs2', 'm_gp3', 'm_gp4'],
    9:  ['m_gs2', 'm_gp3', 'm_gp4'],
    10: ['m_gb']
  }
};

// ============================================================
// 5. BOSS MECHANICS — per-map boss stage debuffs
//    phase1: 100%~70% HP (normal)
//    phase2: 70%~30% HP (weakness — map debuff)
//    phase3: 30%~0%  HP (desperate — upgraded debuff)
// ============================================================
GAME_DATA.BOSS_MECHANICS = {
  sugar_forest: {
    bossId: 'm_sb',
    bossName: '變異糖果王',
    phase2: {
      name: '中毒',
      desc: '每秒扣血',
      effect: 'poison_dot',
      value: 0.02
    },
    phase3: {
      name: '黏稠',
      desc: '全體攻擊 -30%',
      effect: 'atk_reduce',
      value: 0.30
    }
  },
  rust_machine: {
    bossId: 'm_rb',
    bossName: '機械暴走蛛',
    phase2: {
      name: '護盾',
      desc: '普攻傷害 -80%',
      effect: 'normal_atk_reduce',
      value: 0.80
    },
    phase3: {
      name: '反傷',
      desc: '普攻反彈 10%',
      effect: 'reflect',
      value: 0.10
    }
  },
  ice_fire_lake: {
    bossId: 'm_ib',
    bossName: '冰火雙頭龍',
    phase2: {
      name: '凍結',
      desc: '攻速 -50%',
      effect: 'atk_speed_reduce',
      value: 0.50
    },
    phase3: {
      name: '灼燒',
      desc: 'MP 持續流失',
      effect: 'mp_drain',
      value: 0.05
    }
  },
  thunder_town: {
    bossId: 'm_tb',
    bossName: '雷霆萬鈞龍',
    phase2: {
      name: '麻痺',
      desc: '機率跳過行動',
      effect: 'stun_chance',
      value: 0.20
    },
    phase3: {
      name: '連鎖雷擊',
      desc: '暴擊會反噬自己',
      effect: 'crit_backlash',
      value: 0.15
    }
  },
  gravity_island: {
    bossId: 'm_gb',
    bossName: '萬引重力魔王',
    phase2: {
      name: '沉重',
      desc: '攻速/移速 -40%',
      effect: 'speed_reduce',
      value: 0.40
    },
    phase3: {
      name: '崩塌',
      desc: '全防禦 -50%',
      effect: 'defense_reduce',
      value: 0.50
    }
  }
};

// ============================================================
// 6. EQUIPMENT NAME GENERATORS
// ============================================================

// --- Weapon name parts by tier ---
GAME_DATA.WEAPON_NAME_PARTS = {
  t_sugar: {
    prefixes: ['糖衣', '蜜糖', '糖果', '棒棒糖', '七彩'],
    suffixes: ['甜心', '毒刺', '繽紛', '彩虹', '夢幻']
  },
  t_rust: {
    prefixes: ['鏽蝕', '鐵製', '殘破', '古銅', '黯鐵'],
    suffixes: ['殘影', '裂痕', '鏽痕', '沉厚', '堅壁']
  },
  t_arctic: {
    prefixes: ['極地', '冰霜', '雪原', '寒冰', '凍結'],
    suffixes: ['寒光', '冰晶', '霜降', '凛冽', '永冬']
  },
  t_thunder: {
    prefixes: ['雷鳴', '閃電', '雷霆', '風暴', '天雷'],
    suffixes: ['雷光', '轟鳴', '電弧', '怒雷', '疾走']
  },
  t_gravity: {
    prefixes: ['萬引', '重力', '磁力', '引力', '扭曲'],
    suffixes: ['壓碎', '拘束', '扭曲', '引力', '崩塌']
  }
};

// --- Weapon base names by category ---
GAME_DATA.WEAPON_BASE_NAMES = {
  blade:     '刀',
  sword:     '劍',
  hammer:    '槌',
  whip:      '鞭',
  staff:     '棍',
  bow:       '弓',
  throwing:  '暗器'
};

// --- Armor name parts by tier and slot ---
GAME_DATA.ARMOR_NAME_PARTS = {
  t_sugar:  { prefix: '糖衣', slots: { head: '糖帽', body: '糖衣', legs: '糖褲', shoes: '糖靴', shield: '糖盾', accessory: '糖飾' } },
  t_rust:   { prefix: '鏽蝕', slots: { head: '鐵盔', body: '鐵甲', legs: '鐵褲', shoes: '鐵靴', shield: '鐵盾', accessory: '鐵戒' } },
  t_arctic: { prefix: '極地', slots: { head: '冰盔', body: '冰甲', legs: '冰褲', shoes: '冰靴', shield: '冰盾', accessory: '冰墜' } },
  t_thunder:{ prefix: '雷鳴', slots: { head: '雷盔', body: '雷甲', legs: '雷褲', shoes: '雷靴', shield: '雷盾', accessory: '雷環' } },
  t_gravity:{ prefix: '萬引', slots: { head: '引盔', body: '引甲', legs: '引褲', shoes: '引靴', shield: '引盾', accessory: '引飾' } }
};

// --- Random weapon name generator ---
// Returns a name like "糖衣毒刺刀" or "鏽蝕殘影劍"
GAME_DATA.generateWeaponName = function(tier, cat, rng) {
  var parts = GAME_DATA.WEAPON_NAME_PARTS[tier];
  if (!parts) return '未知武器';
  var baseName = GAME_DATA.WEAPON_BASE_NAMES[cat] || '武';
  var prefix = parts.prefixes[Math.floor(rng() * parts.prefixes.length)];
  var suffix = parts.suffixes[Math.floor(rng() * parts.suffixes.length)];
  return prefix + suffix + baseName;
};

// --- Random armor name generator ---
// Returns a name like "糖帽" or "鏽蝕鐵甲"
GAME_DATA.generateArmorName = function(tier, slot, rng) {
  var data = GAME_DATA.ARMOR_NAME_PARTS[tier];
  if (!data) return '未知防具';
  return data.slots[slot] || (data.prefix + '防具');
};

// --- Deterministic weapon name (no rng) ---
// Uses item id hash for consistent naming
GAME_DATA.generateWeaponNameFixed = function(tier, cat, seed) {
  var parts = GAME_DATA.WEAPON_NAME_PARTS[tier];
  if (!parts) return '未知武器';
  var baseName = GAME_DATA.WEAPON_BASE_NAMES[cat] || '武';
  var h = 0;
  for (var i = 0; i < seed.length; i++) {
    h = ((h << 5) - h + seed.charCodeAt(i)) | 0;
  }
  var prefix = parts.prefixes[Math.abs(h) % parts.prefixes.length];
  var suffix = parts.suffixes[Math.abs(h >> 4) % parts.suffixes.length];
  return prefix + suffix + baseName;
};

// --- Deterministic armor name (no rng) ---
GAME_DATA.generateArmorNameFixed = function(tier, slot, seed) {
  var data = GAME_DATA.ARMOR_NAME_PARTS[tier];
  if (!data) return '未知防具';
  return data.slots[slot] || (data.prefix + '防具');
};

// ============================================================
// 7. MONSTER LOOKUP — quick access by id
// ============================================================
GAME_DATA.MONSTER_MAP = {};
CONFIG.MAP_ORDER.forEach(function(mapId) {
  var list = GAME_DATA.MONSTERS[mapId];
  if (!list) return;
  list.forEach(function(m) {
    m.mapId = mapId;
    GAME_DATA.MONSTER_MAP[m.id] = m;
  });
});

// ============================================================
// 8. SKILL BOOK DROP HELPER — get random skill id for a cat+tier
// ============================================================
GAME_DATA.getRandomSkillForBook = function(cat, tier, rng) {
  var candidates = GAME_DATA.SKILLS.filter(function(s) {
    return s.tier === tier && (cat === 'any' || s.cat === cat);
  });
  if (candidates.length === 0) return null;
  return candidates[Math.floor(rng() * candidates.length)];
};

// ============================================================
// 9. TRAINING CAPS per map (mirrors CONFIG.TRAINING_CAPS)
// ============================================================
GAME_DATA.TRAINING_CAPS = {
  sugar_forest: 20,
  rust_machine: 40,
  ice_fire_lake: 60,
  thunder_town: 80,
  gravity_island: 100
};

// ============================================================
// 10. ENHANCE PROTECT SCROLL — special items
// ============================================================
GAME_DATA.SPECIAL_ITEMS = {
  protect_scroll: {
    id: 'protect_scroll',
    name: '保護卷軸',
    desc: '強化失敗時裝備降1階(90%)或不變(10%)，絕不爆裝',
    dropSource: 'boss',
    dropRate: 0.005
  },
  affix_protect: {
    id: 'affix_protect',
    name: '詞綴保護符',
    desc: '洗鍊時保證不出現負面詞綴',
    dropSource: 'special_or_boss',
    dropRate: 0.003
  },
  awaken_stone: {
    id: 'awaken_stone',
    name: '覺醒石',
    desc: '讓+15萬引裝備獲得覺醒詞綴(+5%~8%)',
    dropSource: 'boss绝',
    dropRate: 0.001
  }
};

// ============================================================
// 11. FRAGMENT TABLE — decompose yields
// ============================================================
GAME_DATA.FRAGMENT_TABLE = {
  t_sugar:  1,
  t_rust:   2,
  t_arctic: 4,
  t_thunder: 7,
  t_gravity: 12
};

// ============================================================
// 12. SHOP ITEMS — rotating stock
// ============================================================
GAME_DATA.SHOP_ITEMS = [
  {
    id: 'shop_sugar_weapon',
    name: '糖衣武器(隨機)',
    price: 5000,
    tier: 't_sugar',
    slot: 'weapon',
    pentadMax: 7,
    desc: '隨機武器種類，單一屬性7點'
  },
  {
    id: 'shop_sugar_armor',
    name: '糖衣防具(隨機)',
    price: 3500,
    tier: 't_sugar',
    slot: 'random_armor',
    desc: '隨機部位糖衣防具'
  },
  {
    id: 'shop_rust_special',
    name: '鏽蝕特價裝',
    price: 30000,
    tier: 't_rust',
    slot: 'random',
    pentadMax: 15,
    desc: '隨機部位，單一屬性15'
  }
];

// ============================================================
// 13. MAP BACKGROUND THEMES (for UI flavor text)
// ============================================================
GAME_DATA.MAP_THEMES = {
  sugar_forest: {
    title: '糖衣森林',
    subtitle: '繽紛毒物，保護色怪獸',
    stages: 'Lv.1 ~ Lv.10',
    desc: '糖果色的樹林中，甜蜜的氣息下暗藏殺機。'
  },
  rust_machine: {
    title: '鏽色機械城',
    subtitle: '廢棄機器，生鏽殘骸',
    stages: 'Lv.11 ~ Lv.20',
    desc: '鏽蝕的齒輪仍在轉動，金屬碰撞聲不絕於耳。'
  },
  ice_fire_lake: {
    title: '冰火極地湖',
    subtitle: '藍紅極端，由外到內極限溫度',
    stages: 'Lv.21 ~ Lv.30',
    desc: '冰與火在湖面交界，極端的溫度吞噬一切。'
  },
  thunder_town: {
    title: '雷鎮',
    subtitle: '永無雨日，不時雷擊麻痺',
    stages: 'Lv.31 ~ Lv.40',
    desc: '烏雲永不散去，閃電劈裂每一寸土地。'
  },
  gravity_island: {
    title: '重力島',
    subtitle: '引力異常，連行走都困難',
    stages: 'Lv.41 ~ Lv.50',
    desc: '重力法則在此失效，浮石碎裂漂浮空中。'
  }
};
