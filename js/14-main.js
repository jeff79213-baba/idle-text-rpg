// 14-main.js — Main Game Loop & Initialization
// Ties all systems together: CombatSystem, TrainingSystem, DropSystem,
// SkillSystem, AchievementSystem, SaveSystem, InventorySystem, etc.

/* ================================================================
   GLOBAL GAME STATE
   ================================================================ */
const game = {
  currentSlot: 0,
  state: null,
  activeCharIndex: 0,
  activeTab: 'combat',
  running: false,
  lastTick: 0,
  monsters: [],
  deathTimer: 0,
  combatState: {
    atkTimer: 0,
    skillTimers: {},
    potionCD: 0,
    lockedSkill: null,
    counterCD: 0,
    buffs: [],
    bossPhase: 0,
    sessionStats: {
      kills: 0, bossKills: 0, crits: 0, totalDamage: 0,
      totalGold: 0, deaths: 0, highestDamage: 0, consecutiveCrits: 0
    }
  },
  shopTimer: 0,
  shopItems: [],
  totalPlayTime: 0
};

/* ================================================================
   SAVE MANAGER — 0-based adapter for SaveSystem (1-based)
   ================================================================ */
const SaveManager = {
  load: function(slot) {
    return SaveSystem.load(slot + 1);
  },
  save: function(slot, state) {
    return SaveSystem.save(slot + 1, state);
  },
  delete: function(slot) {
    return SaveSystem.deleteSave(slot + 1);
  },
  getInfo: function(slot) {
    return SaveSystem.getSaveInfo(slot + 1);
  }
};

/* ================================================================
   GAME MANAGER — Character creation helpers
   ================================================================ */
const GameManager = {
  createNewState: function(slot, name, charClass) {
    var c = GameManager.createCharacter(name, charClass);
    var state = {
      v: CONFIG.VERSION,
      ts: Date.now(),
      chars: [null, null, null],
      warehouse: [],
      warehouseCapacity: CONFIG.WAREHOUSE_MAX,
      pity: {},
      achievements: { unlocked: [], titles: [] },
      settings: {
        autoPotionHp: 70,
        autoSkill: true,
        showBattleLog: false,
        autoDecompose: false,
        decomposeTier: 't_sugar',
        decomposeEnhance: 0
      },
      dailyTasks: { date: '', tasks: [] },
      unlockedMaps: ['sugar_forest']
    };
    state.chars[slot] = c;
    return state;
  },

  createCharacter: function(name, charClass) {
    var c = {
      name: name || '冒險者',
      class: charClass || 'knight',
      lv: 1,
      exp: 0,
      stats: {
        str: 5, dex: 5, int: 5, luk: 0,
        kills: 0, bossKills: 0, crits: 0, totalDamage: 0,
        totalGold: 1000, playTime: 0, deaths: 0, highestDamage: 0,
        maxStageCleared: 0, consecutiveCrits: 0, maxConsecutiveCrits: 0,
        maxWinStreak: 0, currentWinStreak: 0,
        loginDays: 1, lastLoginDate: new Date().toISOString().split('T')[0],
        loginCount: 1, totalEquipCollected: 0, maxEnhance: 0,
        skillsLearned: 0, highestSkillTier: 0,
        totalSkillDamage: 0, skillKills: 0,
        everEquipped: 0, consecutiveLogins: 1,
        pityTriggerCount: 0
      },
      hp: 250, maxHp: 250, mp: 60, maxMp: 60,
      map: 'sugar_forest', stage: 1, difficulty: 0,
      equipped: {
        weapon: null, head: null, body: null,
        legs: null, shoes: null, shield: null, accessory: null
      },
      skills: [], learnedSkills: [], skillOrder: [],
      gold: 1000,
      potions: { hp_small: 10, hp_medium: 0, hp_large: 0, mp_small: 5 },
      scrolls: { bless: 0, curse: 0, protect: 0, enhance: 0 },
      fragments: 0
    };
    c.learnedSkills = c.skills;

    var weaponCat = CONFIG.WEAPON_CATS[RNG.randomInt(0, CONFIG.WEAPON_CATS.length - 1)];
    var starterWeapon = InventorySystem.createWeapon('t_sugar', weaponCat, RNG.random);
    if (starterWeapon) {
      c.equipped.weapon = starterWeapon;
      c.stats.everEquipped = 1;
    }

    GameManager.recalcMaxHP(c);
    c.hp = c.maxHp;
    c.mp = c.maxMp;

    return c;
  },

  recalcMaxHP: function(c) {
    c.maxHp = (CONFIG.HP_BASE + c.lv * CONFIG.HP_PER_LEVEL) +
      Math.floor((c.stats.str || 0) / 10) * CONFIG.STR_HP_BONUS;
    c.maxMp = (CONFIG.MP_BASE + c.lv * CONFIG.MP_PER_LEVEL) +
      Math.floor((c.stats.int || 0) / 10) * CONFIG.INT_MP_BONUS;
  }
};

/* ================================================================
   GAME — Main game object
   ================================================================ */
const Game = {
  _loopId: null,
  _lastUIUpdate: 0,
  _lastCheckpoint: 0,

  /* ------------------------------------------------------------
     HELPERS
     ------------------------------------------------------------ */
  getChar: function() {
    if (!game.state || !game.state.chars) return null;
    return game.state.chars[game.activeCharIndex] || null;
  },

  buildCombatWeapon: function(weapon) {
    if (!weapon) return null;
    var enhanceBonus = InventorySystem.getEnhanceATKBonus(weapon.enhance || 0);
    return {
      atk: (weapon.baseAtk || 0) + enhanceBonus,
      enhanceLevel: weapon.enhance || 0,
      tier: weapon.tier || 't_sugar',
      category: weapon.category || 'sword',
      pentad: weapon.pentad || {}
    };
  },

  buildCombatArmor: function(armor) {
    if (!armor) return null;
    var def = InventorySystem.calculateArmorDEF(armor);
    return { def: def, enhanceLevel: armor.enhance || 0 };
  },

  buildEquippedCombat: function(equipped) {
    if (!equipped) return {};
    return {
      weapon: this.buildCombatWeapon(equipped.weapon),
      head: this.buildCombatArmor(equipped.head),
      body: this.buildCombatArmor(equipped.body),
      legs: this.buildCombatArmor(equipped.legs),
      feet: this.buildCombatArmor(equipped.shoes),
      shield: this.buildCombatArmor(equipped.shield),
      accessory: this.buildCombatArmor(equipped.accessory)
    };
  },

  rebuildCombatSkills: function(c) {
    var existingCD = {};
    if (c._combatSkills) {
      for (var i = 0; i < c._combatSkills.length; i++) {
        existingCD[c._combatSkills[i].id] = c._combatSkills[i].cooldown || 0;
      }
    }
    var result = [];
    var skillIds = c.skills || [];
    for (var i = 0; i < skillIds.length; i++) {
      var def = GAME_DATA.SKILL_MAP[skillIds[i]];
      if (!def) continue;
      result.push({
        id: def.id,
        name: def.name,
        tier: def.tier,
        mpCost: def.mpCost,
        cooldown: existingCD[def.id] || 0,
        maxCooldown: CONFIG.SKILL_CD
      });
    }
    c._combatSkills = result;
  },

  prepareCharForCombat: function(c) {
    c.str = c.stats.str || 0;
    c.dex = c.stats.dex || 0;
    c.int = c.stats.int || 0;
    c.luck = c.stats.luk || 0;
    c.accuracy = 0;
    c.currentMap = c.map;
    c.equipment = this.buildEquippedCombat(c.equipped);
    c.buffs = c._buffs || [];
    c.atkTimer = c._atkTimer || 0;
    c.counterCooldown = c._counterCD || 0;
    c.potionCooldown = c._potionCD || 0;
    c.lockedSkill = game.combatState.lockedSkill;
    if (!c._combatSkills || c._combatSkills.length !== (c.skills || []).length) {
      this.rebuildCombatSkills(c);
    }
    c.skills = c._combatSkills;
  },

  syncFromCombat: function(c) {
    c._buffs = c.buffs || [];
    c._atkTimer = c.atkTimer || 0;
    c._counterCD = c.counterCooldown || 0;
    c._potionCD = c.potionCooldown || 0;
    c.hp = Math.max(0, Math.min(c.hp, c.maxHp));
    c.mp = Math.max(0, Math.min(c.mp, c.maxMp));
    c._combatSkills = c.skills;
    c.skills = (c._skillIds || []).slice();
    c.learnedSkills = c.skills;
  },

  buildAchievementStats: function(c) {
    var s = c.stats;
    return {
      loginCount: s.loginCount || 1,
      totalKills: s.kills || 0,
      totalGoldEarned: s.totalGold || 0,
      maxLevel: c.lv || 1,
      highestStageCleared: s.maxStageCleared || 0,
      everEquipped: s.everEquipped || 0,
      skillsLearned: s.skillsLearned || 0,
      totalPlayMinutes: Math.floor((s.playTime || 0) / 60),
      consecutiveLogins: s.consecutiveLogins || 1,
      bossKills: s.bossKills || 0,
      totalCrits: s.crits || 0,
      maxSingleDamage: s.highestDamage || 0,
      maxWinStreak: s.maxWinStreak || 0,
      totalDeaths: s.deaths || 0,
      totalEquipCollected: s.totalEquipCollected || 0,
      maxEnhance: s.maxEnhance || 0,
      highestSkillTier: s.highestSkillTier || 0,
      totalSkillDamage: s.totalSkillDamage || 0,
      skillKills: s.skillKills || 0,
      maxConsecutiveCrits: s.maxConsecutiveCrits || 0,
      pityTriggerCount: s.pityTriggerCount || 0,
      unlocked: game.state ? game.state.achievements.unlocked : [],
      titles: game.state ? game.state.achievements.titles : []
    };
  },

  /* ------------------------------------------------------------
     INIT
     ------------------------------------------------------------ */
  init: function() {
    RNG.init(Date.now());
    SaveSystem.startCheckpoint();
    UI.init();
    game.lastTick = performance.now();
    this._loopId = requestAnimationFrame(this.gameLoop.bind(this));
  },

  /* ------------------------------------------------------------
     START GAME
     ------------------------------------------------------------ */
  startGame: function(slot, state) {
    game.currentSlot = slot;
    game.activeCharIndex = slot;
    game.state = state;
    game.running = false;
    game.deathTimer = 0;
    game.monsters = [];
    game.totalPlayTime = 0;

    game.combatState = {
      atkTimer: 0, skillTimers: {}, potionCD: 0,
      lockedSkill: null, counterCD: 0, buffs: [], bossPhase: 0,
      sessionStats: {
        kills: 0, bossKills: 0, crits: 0, totalDamage: 0,
        totalGold: 0, deaths: 0, highestDamage: 0, consecutiveCrits: 0
      }
    };

    var c = this.getChar();
    if (!c) return;

    c._buffs = [];
    c._atkTimer = 0;
    c._counterCD = 0;
    c._potionCD = 0;
    c._skillIds = (c.skills || []).slice();
    c.learnedSkills = c.skills;

    GameManager.recalcMaxHP(c);
    if (c.hp <= 0) c.hp = c.maxHp;
    if (c.mp <= 0) c.mp = c.maxMp;

    this.rebuildCombatSkills(c);

    this.spawnMonsters();
    game.running = true;

    SaveSystem.setContext(slot, state);

    UI.showMainGame();
  },

  /* ------------------------------------------------------------
     GAME LOOP
     ------------------------------------------------------------ */
  gameLoop: function(timestamp) {
    if (!game.lastTick) game.lastTick = timestamp;
    var dt = (timestamp - game.lastTick) / 1000;
    game.lastTick = timestamp;
    dt = Math.min(dt, 1);

    if (game.running) {
      this.tick(dt);
    } else if (game.deathTimer > 0) {
      game.deathTimer -= dt;
      if (game.deathTimer <= 0) {
        game.deathTimer = 0;
        this.respawn();
      }
    }

    var now = Date.now();
    if (now - this._lastUIUpdate >= 500) {
      this._lastUIUpdate = now;
      if (game.state) {
        UI.renderCharacterBar();
        if (game.activeTab === 'combat') {
          UI.renderCombatTab();
        }
      }
    }

    if (now - this._lastCheckpoint >= CONFIG.CHECKPOINT_MS) {
      this._lastCheckpoint = now;
      this.periodicSave();
    }

    this._loopId = requestAnimationFrame(this.gameLoop.bind(this));
  },

  /* ------------------------------------------------------------
     MAIN TICK
     ------------------------------------------------------------ */
  tick: function(dt) {
    var c = this.getChar();
    if (!c || c.hp <= 0) return;
    if (game.monsters.length === 0) return;

    this.prepareCharForCombat(c);

    var result = CombatSystem.processTick(c, game.monsters, dt, null);

    TrainingSystem.processTraining(c, dt);

    this.syncFromCombat(c);

    for (var i = 0; i < result.killedMonsters.length; i++) {
      var km = result.killedMonsters[i];
      var monsterTemplate = GAME_DATA.MONSTER_MAP[km.id];
      if (monsterTemplate) {
        this.processMonsterDrops(monsterTemplate, c);
      }

      c.stats.kills++;
      game.combatState.sessionStats.kills++;
      if (km.isBoss) {
        c.stats.bossKills++;
        game.combatState.sessionStats.bossKills++;
      }
    }

    for (var j = 0; j < result.logEntries.length; j++) {
      var entry = result.logEntries[j];
      if (entry.indexOf('暴擊') === 0 || entry.indexOf('\u66B4\u64CA') === 0) {
        c.stats.crits++;
        game.combatState.sessionStats.crits++;
        c.stats.consecutiveCrits++;
        if (c.stats.consecutiveCrits > c.stats.maxConsecutiveCrits) {
          c.stats.maxConsecutiveCrits = c.stats.consecutiveCrits;
        }
      } else {
        c.stats.consecutiveCrits = 0;
      }
    }

    if (result.damageDealt > 0) {
      c.stats.totalDamage += result.damageDealt;
      game.combatState.sessionStats.totalDamage += result.damageDealt;
      if (result.damageDealt > c.stats.highestDamage) {
        c.stats.highestDamage = result.damageDealt;
      }
      if (result.damageDealt > game.combatState.sessionStats.highestDamage) {
        game.combatState.sessionStats.highestDamage = result.damageDealt;
      }
    }

    if (result.stageCleared) {
      this.handleStageClear();
    }

    if (result.playerDied || c.hp <= 0) {
      this.handleDeath();
      return;
    }

    var settings = game.state.settings || {};
    if (settings.autoPotionHp > 0 && c._potionCD <= 0) {
      var threshold = settings.autoPotionHp / 100;
      if (c.hp / c.maxHp < threshold) {
        this.usePotion();
      }
    }

    c.stats.playTime += dt;
    game.totalPlayTime += dt;

    game.shopTimer -= dt;
    if (game.shopTimer <= 0) {
      this.updateShop();
    }
  },

  /* ------------------------------------------------------------
     SPAWN MONSTERS
     ------------------------------------------------------------ */
  spawnMonsters: function() {
    var c = this.getChar();
    if (!c) return;
    game.monsters = [];

    var mapId = c.map;
    var stage = c.stage;
    var difficulty = c.difficulty || 0;
    var isBossStage = (stage === CONFIG.BOSS_STAGE);

    var monsterIds = GAME_DATA.STAGE_CONFIG[mapId] && GAME_DATA.STAGE_CONFIG[mapId][stage];
    if (!monsterIds || monsterIds.length === 0) return;

    var hpMult = CONFIG.DIFF_HP_MULT[difficulty] || 1;
    var atkMult = CONFIG.DIFF_ATK_MULT[difficulty] || 1;

    if (isBossStage) {
      var bossId = monsterIds[0];
      var bossTemplate = GAME_DATA.MONSTER_MAP[bossId];
      if (bossTemplate) {
        game.monsters.push(this.createMonsterInstance(bossTemplate, hpMult, atkMult));
      }
    } else {
      var count = Math.min(monsterIds.length, 2 + Math.floor(stage / 3));
      count = Math.max(2, Math.min(count, 5));
      var selected = RNG.shuffle(monsterIds).slice(0, count);

      for (var i = 0; i < selected.length; i++) {
        var template = GAME_DATA.MONSTER_MAP[selected[i]];
        if (template) {
          game.monsters.push(this.createMonsterInstance(template, hpMult, atkMult));
        }
      }
    }
  },

  createMonsterInstance: function(template, hpMult, atkMult) {
    var hp = Math.floor(template.hp * hpMult);
    var atk = Math.floor(RNG.randomInt(template.atkMin, template.atkMax) * atkMult);
    return {
      id: template.id,
      name: template.name,
      type: template.type,
      hp: hp,
      maxHp: hp,
      atk: atk,
      attackInterval: 1.0,
      cooldown: 0,
      isBoss: template.type === 'boss',
      bossPhase: 0,
      statusEffects: [],
      _dead: false
    };
  },

  /* ------------------------------------------------------------
     PROCESS MONSTER DROPS
     ------------------------------------------------------------ */
  processMonsterDrops: function(monsterTemplate, c) {
    var mapId = c.map;
    var difficulty = c.difficulty || 0;
    var equipped = c.equipped || {};

    var drops = DropSystem.rollDrops(
      monsterTemplate, mapId, game.state.pity,
      difficulty, equipped, RNG.random.bind(RNG)
    );

    for (var i = 0; i < drops.length; i++) {
      var drop = drops[i];

      if (drop.type === 'gold') {
        c.gold += drop.amount;
        c.stats.totalGold += drop.amount;
        game.combatState.sessionStats.totalGold += drop.amount;
      } else if (drop.type === 'skill_book') {
        var learned = SkillSystem.learnSkill(c, drop.skillId);
        if (learned) {
          c._skillIds = (c.skills || []).slice();
          this.rebuildCombatSkills(c);
          c.stats.skillsLearned = (c.skills || []).length;
          if (drop.tier > c.stats.highestSkillTier) {
            c.stats.highestSkillTier = drop.tier;
          }
        }
      } else if (drop.type === 'scroll') {
        c.scrolls.enhance = (c.scrolls.enhance || 0) + 1;
      } else if (drop.type === 'bless') {
        c.scrolls.bless = (c.scrolls.bless || 0) + 1;
      } else if (drop.type === 'curse') {
        c.scrolls.curse = (c.scrolls.curse || 0) + 1;
      } else if (drop.tier) {
        if (game.state.warehouse.length < game.state.warehouseCapacity) {
          game.state.warehouse.push(drop);
          c.stats.totalEquipCollected = (c.stats.totalEquipCollected || 0) + 1;
        }
      }
    }
  },

  /* ------------------------------------------------------------
     HANDLE STAGE CLEAR
     ------------------------------------------------------------ */
  handleStageClear: function() {
    var c = this.getChar();
    if (!c) return;

    var isBossStage = (c.stage === CONFIG.BOSS_STAGE);

    if (c.stage > c.stats.maxStageCleared) {
      c.stats.maxStageCleared = c.stage;
    }

    c.stats.currentWinStreak = (c.stats.currentWinStreak || 0) + 1;
    if (c.stats.currentWinStreak > c.stats.maxWinStreak) {
      c.stats.maxWinStreak = c.stats.currentWinStreak;
    }

    var baseExp = CONFIG.MAP_BASE_EXP[c.map] || 5;
    var diffMult = CONFIG.DIFF_EXP_MULT[c.difficulty] || 1;
    var clearBonus = baseExp * diffMult * (1 + c.stage * 0.1);
    c.exp += Math.floor(clearBonus);

    var goldBonus = Math.floor(baseExp * 0.5 * (1 + c.stage * 0.05));
    c.gold += goldBonus;
    c.stats.totalGold += goldBonus;

    if (isBossStage) {
      var mapIdx = CONFIG.MAP_ORDER.indexOf(c.map);
      var nextMap = CONFIG.MAP_ORDER[mapIdx + 1];
      if (nextMap && TrainingSystem.isMapUnlocked(nextMap, c.lv)) {
        c.map = nextMap;
        c.stage = 1;
        if (game.state.unlockedMaps.indexOf(nextMap) < 0) {
          game.state.unlockedMaps.push(nextMap);
        }
      } else {
        c.difficulty = Math.min(c.difficulty + 1, CONFIG.DIFF_NAMES.length - 1);
        c.stage = 1;
      }
    } else {
      c.stage = Math.min(c.stage + 1, CONFIG.MAP_STAGES_PER_MAP);
    }

    this.checkLevelUp();
    this.spawnMonsters();
  },

  advanceStage: function() {
    this.handleStageClear();
  },

  /* ------------------------------------------------------------
     HANDLE DEATH
     ------------------------------------------------------------ */
  handleDeath: function() {
    var c = this.getChar();
    if (!c) return;

    c.stats.deaths++;
    game.combatState.sessionStats.deaths++;

    var lostGold = Math.floor(c.gold * 0.05);
    c.gold = Math.max(0, c.gold - lostGold);

    c.stats.currentWinStreak = 0;

    game.running = false;
    game.deathTimer = 3;
    c.hp = 0;
  },

  respawn: function() {
    var c = this.getChar();
    if (!c) return;

    c.hp = c.maxHp;
    c.mp = c.maxMp;
    c._buffs = [];
    c._atkTimer = 0;
    c._counterCD = 0;
    c._potionCD = 0;

    this.spawnMonsters();
    game.running = true;
  },

  /* ------------------------------------------------------------
     CHECK LEVEL UP
     ------------------------------------------------------------ */
  checkLevelUp: function() {
    var c = this.getChar();
    if (!c) return;
    var leveledUp = TrainingSystem.checkLevelUp(c);
    if (leveledUp) {
      GameManager.recalcMaxHP(c);
      c.hp = c.maxHp;
      c.mp = c.maxMp;
    }
  },

  /* ------------------------------------------------------------
     CHECK ACHIEVEMENTS
     ------------------------------------------------------------ */
  checkAchievements: function() {
    var c = this.getChar();
    if (!c || !game.state) return;

    var achStats = this.buildAchievementStats(c);
    var newlyUnlocked = AchievementSystem.checkAll(achStats);

    for (var i = 0; i < newlyUnlocked.length; i++) {
      var achId = newlyUnlocked[i];
      if (game.state.achievements.unlocked.indexOf(achId) < 0) {
        game.state.achievements.unlocked.push(achId);
        var reward = AchievementSystem.getAchievementReward(achId);
        if (reward) {
          c.gold += (reward.gold || 0);
          c.scrolls.enhance = (c.scrolls.enhance || 0) + (reward.scrolls || 0);
          c.scrolls.bless = (c.scrolls.bless || 0) + (reward.blessScrolls || 0);
          c.scrolls.protect = (c.scrolls.protect || 0) + (reward.protectScroll || 0);
          c.fragments = (c.fragments || 0) + (reward.stones || 0);
        }
      }
    }

    var specialTitles = AchievementSystem.getSpecialTitles(
      game.state.achievements.unlocked
    );
    var basicTitle = AchievementSystem.getTitle(
      game.state.achievements.unlocked.length
    );
    game.state.achievements.titles = [basicTitle].concat(specialTitles);
  },

  /* ------------------------------------------------------------
     UPDATE SHOP
     ------------------------------------------------------------ */
  updateShop: function() {
    game.shopTimer = CONFIG.SHOP_REFRESH_MS / 1000;
    game.shopItems = [];

    for (var i = 0; i < GAME_DATA.SHOP_ITEMS.length; i++) {
      var template = GAME_DATA.SHOP_ITEMS[i];
      var item = null;

      if (template.slot === 'weapon') {
        var cat = CONFIG.WEAPON_CATS[RNG.randomInt(0, CONFIG.WEAPON_CATS.length - 1)];
        item = InventorySystem.createWeapon(template.tier, cat, RNG.random);
      } else if (template.slot === 'random_armor' || template.slot === 'random') {
        var armorSlots = ['head', 'body', 'legs', 'shoes', 'shield'];
        var slot = armorSlots[RNG.randomInt(0, armorSlots.length - 1)];
        item = InventorySystem.createArmor(template.tier, slot, RNG.random);
      }

      game.shopItems.push({
        id: template.id,
        name: template.name,
        price: template.price,
        desc: template.desc,
        item: item,
        sold: false
      });
    }
  },

  buyShopItem: function(index) {
    var c = this.getChar();
    if (!c) return false;
    var shopItem = game.shopItems[index];
    if (!shopItem || shopItem.sold) return false;
    if (c.gold < shopItem.price) return false;

    if (game.state.warehouse.length >= game.state.warehouseCapacity) {
      UI.showMessage('倉庫已滿！');
      return false;
    }

    c.gold -= shopItem.price;
    if (shopItem.item) {
      game.state.warehouse.push(shopItem.item);
      c.stats.totalEquipCollected = (c.stats.totalEquipCollected || 0) + 1;
    }
    shopItem.sold = true;
    return true;
  },

  /* ------------------------------------------------------------
     USE POTION
     ------------------------------------------------------------ */
  usePotion: function() {
    var c = this.getChar();
    if (!c || c.hp <= 0) return false;
    if (c._potionCD > 0) return false;

    var potions = c.potions || {};
    var used = false;
    var healAmount = 0;

    if (potions.hp_large > 0) {
      potions.hp_large--;
      healAmount = CONFIG.POTIONS.hp_large.hp;
      used = true;
    } else if (potions.hp_medium > 0) {
      potions.hp_medium--;
      healAmount = CONFIG.POTIONS.hp_medium.hp;
      used = true;
    } else if (potions.hp_small > 0) {
      potions.hp_small--;
      healAmount = CONFIG.POTIONS.hp_small.hp;
      used = true;
    }

    if (used) {
      c.hp = Math.min(c.hp + healAmount, c.maxHp);
      c._potionCD = CONFIG.POTION_CD / 1000;
    }
    return used;
  },

  /* ------------------------------------------------------------
     ENTER MAP
     ------------------------------------------------------------ */
  enterMap: function(mapKey) {
    var c = this.getChar();
    if (!c) return;
    if (!TrainingSystem.isMapUnlocked(mapKey, c.lv)) return;
    if (CONFIG.MAP_ORDER.indexOf(mapKey) < 0) return;

    c.map = mapKey;
    c.stage = 1;
    this.spawnMonsters();
    game.running = true;
  },

  /* ------------------------------------------------------------
     PERIODIC SAVE
     ------------------------------------------------------------ */
  periodicSave: function() {
    if (!game.state) return;
    SaveSystem.autoSave();
  },

  /* ------------------------------------------------------------
     STOP
     ------------------------------------------------------------ */
  stop: function() {
    game.running = false;
    if (this._loopId) {
      cancelAnimationFrame(this._loopId);
      this._loopId = null;
    }
    SaveSystem.stopCheckpoint();
    this.periodicSave();
  }
};

window.Game = Game;

/* ================================================================
   BOOT
   ================================================================ */
document.addEventListener('DOMContentLoaded', function() {
  Game.init();
});
