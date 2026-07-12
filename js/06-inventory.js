// 06-inventory.js — Equipment / Inventory Management System

const InventorySystem = (() => {

  var _uidCounter = 0;

  function generateUID() {
    _uidCounter++;
    var ts = Date.now().toString(36);
    var r = Math.floor(Math.random() * 0xFFFF).toString(36);
    return 'i_' + ts + '_' + r + '_' + _uidCounter;
  }

  function _rollRank(tierRates, rng) {
    var ranks = CONFIG.RANK_RANGES;
    var r = rng();
    var cumul = 0;
    for (var i = 0; i < tierRates.length; i++) {
      cumul += tierRates[i];
      if (r < cumul) return ranks[i];
    }
    return ranks[ranks.length - 1];
  }

  function _shuffleOrder(rng) {
    var attrs = ['weight', 'sharpness', 'accuracy', 'flexibility', 'counter'];
    for (var i = attrs.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = attrs[i]; attrs[i] = attrs[j]; attrs[j] = tmp;
    }
    return attrs;
  }

  function createWeapon(tier, cat, rng) {
    var tierData = CONFIG.TIERS[tier];
    if (!tierData) return null;

    var pentad = { weight: 0, sharpness: 0, accuracy: 0, flexibility: 0, counter: 0 };
    var order = _shuffleOrder(rng);
    var totalCap = tierData.totalCap;
    var remaining = totalCap;
    var maxSCount = 0;

    for (var i = 0; i < 4; i++) {
      var attr = order[i];
      var attrsLeft = 4 - i;
      var rank = _rollRank(tierData.rates, rng);
      if (rank.name === 'S') maxSCount++;

      var minV = rank.min;
      var maxV = rank.max;
      var roomForRest = attrsLeft;
      var ceiling = remaining - roomForRest;
      if (ceiling < minV) {
        pentad[attr] = Math.max(1, remaining - (attrsLeft));
        remaining -= pentad[attr];
        continue;
      }
      maxV = Math.min(maxV, ceiling);
      if (minV > maxV) minV = maxV;
      pentad[attr] = Math.floor(rng() * (maxV - minV + 1)) + minV;
      remaining -= pentad[attr];
    }

    pentad[order[4]] = Math.max(0, remaining);

    var baseAtk = CONFIG.WEAPON_BASE_ATK[tier] || 50;
    var name = GAME_DATA.generateWeaponNameFixed(tier, cat, generateUID());
    var affixes = getAffixes(tier, rng);

    return {
      uid: generateUID(),
      type: 'weapon',
      category: cat,
      tier: tier,
      tierLabel: tierData.name,
      name: name,
      enhance: 0,
      baseAtk: baseAtk,
      pentad: pentad,
      affixes: affixes
    };
  }

  function createArmor(tier, slot, rng) {
    var tierData = CONFIG.TIERS[tier];
    if (!tierData) return null;

    var baseDef = (CONFIG.ARMOR_BASE_DEF[tier] && CONFIG.ARMOR_BASE_DEF[tier][slot]) || 0;
    var name = GAME_DATA.generateArmorNameFixed(tier, slot, generateUID());
    var affixes = getAffixes(tier, rng);

    return {
      uid: generateUID(),
      type: 'armor',
      slot: slot,
      tier: tier,
      tierLabel: tierData.name,
      name: name,
      enhance: 0,
      baseDef: baseDef,
      affixes: affixes
    };
  }

  function getAffixes(tier, rng) {
    var countRange = CONFIG.AFFIX_COUNT[tier] || [1, 1];
    var minCount = countRange[0];
    var maxCount = countRange[1];
    var count = Math.floor(rng() * (maxCount - minCount + 1)) + minCount;

    var allPositive = CONFIG.AFFIX_NORMAL.concat(CONFIG.AFFIX_RARE, CONFIG.AFFIX_EPIC);
    var negatives = CONFIG.AFFIX_NEGATIVE;
    var usedIds = {};
    var result = [];

    for (var i = 0; i < count; i++) {
      if (result.length >= 6) break;

      var affixDef = _pickUniqueAffix(allPositive, usedIds, rng);
      if (!affixDef) break;
      usedIds[affixDef.id] = true;

      var value = rng() * (affixDef.maxVal - affixDef.minVal) + affixDef.minVal;
      value = Math.round(value * 10) / 10;
      result.push({
        id: affixDef.id,
        name: affixDef.name,
        desc: affixDef.desc,
        value: value,
        negative: false
      });

      if (rng() < 0.35) {
        var negDef = _pickUniqueAffix(negatives, usedIds, rng);
        if (negDef) {
          usedIds[negDef.id] = true;
          var negVal = rng() * (negDef.maxVal - negDef.minVal) + negDef.minVal;
          negVal = Math.round(negVal * 10) / 10;
          result.push({
            id: negDef.id,
            name: negDef.name,
            desc: negDef.desc,
            value: negVal,
            negative: true
          });
        }
      }
    }

    return result;
  }

  function _pickUniqueAffix(pool, usedIds, rng) {
    var attempts = 0;
    while (attempts < 20) {
      var idx = Math.floor(rng() * pool.length);
      var affix = pool[idx];
      if (!usedIds[affix.id]) return affix;
      attempts++;
    }
    return null;
  }

  function calculateWeaponATK(weapon) {
    if (!weapon) return 0;
    var base = weapon.baseAtk || 0;
    var level = weapon.enhance || 0;
    var bonus = 0;
    var table = CONFIG.WEAPON_ENHANCE_ATK;
    for (var i = 1; i <= level && i < table.length; i++) {
      bonus += table[i];
    }
    return base + bonus;
  }

  function calculateArmorDEF(armor) {
    if (!armor) return 0;
    var base = armor.baseDef || 0;
    var level = armor.enhance || 0;
    var bonus = getEnhanceBonus(level, armor.slot, armor.tier);
    return base + bonus;
  }

  function getEnhanceBonus(level, slot, tier) {
    if (level <= 0) return 0;
    var defTable = CONFIG.ARMOR_ENHANCE_DEF[tier];
    if (!defTable) return level * 1;
    var perLv = defTable;
    var total = 0;
    for (var i = 1; i <= level; i++) {
      if (i <= 4) total += perLv[0];
      else if (i <= 8) total += perLv[1];
      else total += perLv[2];
    }
    return total;
  }

  function getEnhanceATKBonus(level) {
    if (level <= 0) return 0;
    var table = CONFIG.WEAPON_ENHANCE_ATK;
    var bonus = 0;
    for (var i = 1; i <= level && i < table.length; i++) {
      bonus += table[i];
    }
    return bonus;
  }

  function calculateTotalDEF(equippedArmors) {
    var total = 0;
    if (!equippedArmors) return 0;
    CONFIG.SLOTS.forEach(function(slot) {
      var a = equippedArmors[slot];
      if (a) total += calculateArmorDEF(a);
    });
    return total;
  }

  function getWeaponPentadStats(weapon) {
    if (!weapon || !weapon.pentad) {
      return { weight: 0, sharpness: 0, accuracy: 0, flexibility: 0, counter: 0 };
    }
    return {
      weight: weapon.pentad.weight || 0,
      sharpness: weapon.pentad.sharpness || 0,
      accuracy: weapon.pentad.accuracy || 0,
      flexibility: weapon.pentad.flexibility || 0,
      counter: weapon.pentad.counter || 0
    };
  }

  function decompose(item) {
    if (!item) return 0;
    var fragments = CONFIG.DECOMPOSE_FRAGMENTS[item.tier] || 1;
    if (item.type === 'weapon' && item.pentad) {
      var total = 0;
      var keys = ['weight', 'sharpness', 'accuracy', 'flexibility', 'counter'];
      keys.forEach(function(k) { total += item.pentad[k] || 0; });
      fragments += Math.floor(total / 10);
    }
    if (item.enhance && item.enhance > 0) {
      fragments += item.enhance;
    }
    return fragments;
  }

  function getItemPower(item) {
    if (!item) return 0;
    var power = 0;
    var tierOrder = { t_sugar: 0, t_rust: 1, t_arctic: 2, t_thunder: 3, t_gravity: 4 };
    power += (tierOrder[item.tier] || 0) * 100;

    if (item.type === 'weapon') {
      power += calculateWeaponATK(item);
      if (item.pentad) {
        var keys = ['weight', 'sharpness', 'accuracy', 'flexibility', 'counter'];
        keys.forEach(function(k) { power += (item.pentad[k] || 0) * 2; });
      }
    } else if (item.type === 'armor') {
      power += calculateArmorDEF(item) * 3;
    }

    power += (item.enhance || 0) * 15;

    if (item.affixes) {
      item.affixes.forEach(function(a) {
        if (a.negative) power -= a.value * 5;
        else power += a.value * 8;
      });
    }

    return Math.round(power);
  }

  return {
    generateUID: generateUID,
    createWeapon: createWeapon,
    createArmor: createArmor,
    getAffixes: getAffixes,
    calculateWeaponATK: calculateWeaponATK,
    calculateArmorDEF: calculateArmorDEF,
    calculateTotalDEF: calculateTotalDEF,
    getEnhanceBonus: getEnhanceBonus,
    getEnhanceATKBonus: getEnhanceATKBonus,
    getWeaponPentadStats: getWeaponPentadStats,
    decompose: decompose,
    getItemPower: getItemPower
  };
})();
