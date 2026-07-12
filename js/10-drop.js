// 10-drop.js — Drop/Loot System with Pity Mechanics
// Global: DropSystem
// Depends on: CONFIG, GAME_DATA, RNG, InventorySystem

var DropSystem = (function () {
  var PITY_THRESHOLD = 5;

  function _diffMult(difficulty) {
    return CONFIG.DIFF_DROP_MULT[difficulty] || 1;
  }

  function _affixBonus(equipped, affixId) {
    var bonus = 0;
    if (!equipped) return 0;
    var slots = CONFIG.SLOTS.concat(['weapon']);
    for (var i = 0; i < slots.length; i++) {
      var item = equipped[slots[i]];
      if (!item || !item.affixes) continue;
      for (var j = 0; j < item.affixes.length; j++) {
        var af = item.affixes[j];
        if (af.id === affixId && !af.negative) bonus += af.value / 100;
      }
    }
    return bonus;
  }

  function _pityKey(mapId, dropType) {
    return mapId + ':' + dropType;
  }

  function checkPity(pityCounters, mapId, dropType) {
    var key = _pityKey(mapId, dropType);
    var count = pityCounters[key] || 0;
    if (count >= PITY_THRESHOLD) {
      pityCounters[key] = 0;
      return true;
    }
    return false;
  }

  function _incrementPity(pityCounters, mapId, dropType) {
    var key = _pityKey(mapId, dropType);
    pityCounters[key] = (pityCounters[key] || 0) + 1;
  }

  function _resetPity(pityCounters, mapId, dropType) {
    var key = _pityKey(mapId, dropType);
    pityCounters[key] = 0;
  }

  function _dropTypeKey(entry) {
    if (entry.type === 'equip') return 'equip_' + (entry.tier || 'any');
    if (entry.type === 'skill_book') return 'book_' + (entry.tier || 0);
    if (entry.type === 'scroll') return 'scroll';
    if (entry.type === 'bless') return 'bless';
    if (entry.type === 'curse') return 'curse';
    return 'misc';
  }

  function getTierForMap(mapId, difficulty) {
    var tierOrder = CONFIG.MAP_ORDER;
    var idx = tierOrder.indexOf(mapId);
    if (idx < 0) idx = 0;

    var tiers = ['t_sugar', 't_rust', 't_arctic', 't_thunder', 't_gravity'];
    var weights = [0, 0, 0, 0, 0];

    weights[idx] = 70;
    if (idx > 0) weights[idx - 1] = 25;
    if (idx < tiers.length - 1) weights[idx + 1] = 4;

    var diffBonus = difficulty * 3;
    if (idx < tiers.length - 1) {
      weights[idx + 1] += diffBonus;
      weights[idx] -= diffBonus;
    }

    return RNG.weightedPick(tiers, weights);
  }

  function rollEquipmentDrop(mapId, difficulty, rng) {
    var rand = rng || RNG.random.bind(RNG);
    var tier = getTierForMap(mapId, difficulty);
    var isWeapon = rand() < 0.4;

    if (isWeapon) {
      var cat = CONFIG.WEAPON_CATS[Math.floor(rand() * CONFIG.WEAPON_CATS.length)];
      return InventorySystem.createWeapon(tier, cat, rand);
    } else {
      var armorSlots = ['head', 'body', 'legs', 'shoes', 'shield', 'accessory'];
      var slot = armorSlots[Math.floor(rand() * armorSlots.length)];
      return InventorySystem.createArmor(tier, slot, rand);
    }
  }

  function rollSkillBookDrop(mapId, monsterType, rng) {
    var rand = rng || RNG.random.bind(RNG);
    var skillTier;
    var monsterRoll = rand();

    if (monsterType === 'boss') {
      skillTier = 2;
      if (monsterRoll < 0.15) skillTier = 3;
      if (monsterRoll < 0.0001) skillTier = 4;
    } else if (monsterType === 'special') {
      skillTier = 1;
      if (monsterRoll < 0.03) skillTier = 2;
      if (monsterRoll < 0.001) skillTier = 3;
    } else if (monsterType === 'strong') {
      skillTier = 1;
      if (monsterRoll < 0.02) skillTier = 2;
    } else {
      skillTier = 0;
      if (monsterRoll < 0.01) skillTier = 1;
    }

    var candidates = GAME_DATA.SKILLS.filter(function (s) {
      return s.tier === skillTier;
    });
    if (candidates.length === 0) return null;
    var picked = candidates[Math.floor(rand() * candidates.length)];

    return {
      type: 'skill_book',
      skillId: picked.id,
      skillName: picked.name,
      cat: picked.cat,
      tier: picked.tier,
      tierLabel: CONFIG.SKILL_TIER_NAMES[picked.tier]
    };
  }

  function rollScrollDrop(mapId, monsterType, difficulty, rng) {
    var rand = rng || RNG.random.bind(RNG);
    var diffMult = _diffMult(difficulty);
    var roll = rand();

    if (monsterType === 'boss') {
      if (roll < 0.03 * diffMult) return { type: 'bless', name: '祝福卷軸' };
      if (roll < 0.06 * diffMult) return { type: 'curse', name: '詛咒卷軸' };
      if (roll < 0.10 * diffMult) return { type: 'scroll', name: '強化卷軸' };
    } else if (monsterType === 'special') {
      if (roll < 0.06 * diffMult) return { type: 'scroll', name: '強化卷軸' };
    } else if (monsterType === 'strong') {
      if (roll < 0.04 * diffMult) return { type: 'scroll', name: '強化卷軸' };
    } else {
      if (roll < 0.02 * diffMult) return { type: 'scroll', name: '強化卷軸' };
    }
    return null;
  }

  function rollDrops(monster, mapId, pityCounters, difficulty, equipped, rng) {
    var rand = rng || RNG.random.bind(RNG);
    var drops = [];
    var diffMult = _diffMult(difficulty);
    var luckBonus = _affixBonus(equipped, 'lucky_drop') - _affixBonus(equipped, 'bad_luck');
    var gatherBonus = _affixBonus(equipped, 'gather');

    var table = GAME_DATA.DROP_TABLES[mapId];
    if (!table || !table[monster.id]) return drops;
    var entry = table[monster.id];

    if (entry.guaranteed) {
      for (var g = 0; g < entry.guaranteed.length; g++) {
        var gItem = entry.guaranteed[g];
        if (gItem.type === 'gold') {
          var goldAmt = Math.floor(rand() * (gItem.max - gItem.min + 1)) + gItem.min;
          drops.push({ type: 'gold', amount: goldAmt });
        }
      }
    }

    if (!entry.drops) return drops;

    for (var d = 0; d < entry.drops.length; d++) {
      var drop = entry.drops[d];
      var dropType = _dropTypeKey(drop);
      var forced = checkPity(pityCounters, mapId, dropType);
      var rate = drop.rate * diffMult * (1 + luckBonus);

      if (forced || rand() < rate) {
        _resetPity(pityCounters, mapId, dropType);

        if (drop.type === 'gold') {
          var gold = Math.floor(rand() * (drop.max - drop.min + 1)) + drop.min;
          drops.push({ type: 'gold', amount: gold });

        } else if (drop.type === 'equip') {
          var tier = drop.tier || getTierForMap(mapId, difficulty);
          var equipDrops = CONFIG.EQUIP_DROP_COUNT[tier] || 1;
          for (var e = 0; e < equipDrops; e++) {
            if (drop.slot === 'weapon') {
              var cat = CONFIG.WEAPON_CATS[Math.floor(rand() * CONFIG.WEAPON_CATS.length)];
              drops.push(InventorySystem.createWeapon(tier, cat, rand));
            } else if (drop.slot === 'armor') {
              var armorSlots = ['head', 'body', 'legs', 'shoes', 'shield'];
              var slot = armorSlots[Math.floor(rand() * armorSlots.length)];
              drops.push(InventorySystem.createArmor(tier, slot, rand));
            } else {
              drops.push(rollEquipmentDrop(mapId, difficulty, rand));
            }
          }

        } else if (drop.type === 'skill_book') {
          var book = rollSkillBookDrop(mapId, monster.type, rand);
          if (book) drops.push(book);

        } else if (drop.type === 'scroll') {
          var scrollRoll = rand();
          if (scrollRoll < 0.02 * (1 + gatherBonus)) {
            drops.push({ type: 'bless', name: '祝福卷軸' });
          } else if (scrollRoll < 0.04 * (1 + gatherBonus)) {
            drops.push({ type: 'curse', name: '詛咒卷軸' });
          } else {
            drops.push({ type: 'scroll', name: '強化卷軸' });
          }

        } else if (drop.type === 'bless') {
          drops.push({ type: 'bless', name: '祝福卷軸' });
        } else if (drop.type === 'curse') {
          drops.push({ type: 'curse', name: '詛咒卷軸' });
        }
      } else {
        _incrementPity(pityCounters, mapId, dropType);
      }
    }

    return drops;
  }

  return {
    PITY_THRESHOLD: PITY_THRESHOLD,
    rollDrops: rollDrops,
    rollEquipmentDrop: rollEquipmentDrop,
    rollSkillBookDrop: rollSkillBookDrop,
    rollScrollDrop: rollScrollDrop,
    getTierForMap: getTierForMap,
    checkPity: checkPity
  };
})();
