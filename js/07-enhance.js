// 07-enhance.js — Enhancement / Refinement System

const EnhanceSystem = (() => {

  function enhance(item, scrollType, gold) {
    if (!item) {
      return { success: false, destroyed: false, maintained: false, message: '無效裝備', newEnhance: 0 };
    }

    var level = item.enhance || 0;
    var isWeapon = item.type === 'weapon';
    var maxLevel = CONFIG.ENHANCE_MAX;
    var safeZone = isWeapon ? CONFIG.WEAPON_SAFE : CONFIG.ARMOR_SAFE;

    if (level >= maxLevel) {
      return { success: false, destroyed: false, maintained: false, message: '已達最高強化等級', newEnhance: level };
    }

    if (gold < CONFIG.ENHANCE_COST) {
      return { success: false, destroyed: false, maintained: false, message: '金幣不足（需' + CONFIG.ENHANCE_COST + '）', newEnhance: level };
    }

    var newLevel = level;
    var destroyed = false;
    var maintained = false;
    var success = false;
    var message = '';

    if (scrollType === 'curse') {
      newLevel = Math.max(0, level - 1);
      message = '诅咒卷軸：強化等級 -1（+' + level + '→+' + newLevel + '）';
      return { success: false, destroyed: false, maintained: false, message: message, newEnhance: newLevel };
    }

    if (scrollType === 'protect') {
      var roll = RNG.random();
      if (level < safeZone) {
        newLevel = level + 1;
        success = true;
        message = '保護卷軸：強化成功！（+' + level + '→+' + newLevel + '）';
      } else if (roll < 0.10) {
        newLevel = level + 1;
        success = true;
        message = '保護卷軸：強化成功！（+' + level + '→+' + newLevel + '）';
      } else if (roll < 0.10 + 0.90) {
        newLevel = Math.max(0, level - 1);
        maintained = false;
        message = '保護卷軸：強化失敗，等級 -1（+' + level + '→+' + newLevel + '）';
      }
      return { success: success, destroyed: false, maintained: maintained, message: message, newEnhance: newLevel };
    }

    // Normal or bless scroll
    if (level < safeZone) {
      newLevel = level + 1;
      success = true;
      message = '強化成功！（+' + level + '→+' + newLevel + '）';

      if (scrollType === 'bless' && level + 1 >= safeZone) {
        var bonusRoll = RNG.randomInt(1, 3);
        var extra = Math.min(bonusRoll, maxLevel - newLevel);
        newLevel += extra;
        if (extra > 0) {
          message = '祝福卷軸：強化大成功！（+' + level + '→+' + newLevel + '，+' + (1 + extra) + '級）';
        }
      }

      return { success: true, destroyed: false, maintained: false, message: message, newEnhance: newLevel };
    }

    // Past safe zone — use enhancement table
    var table = CONFIG.ENHANCE_TABLE;
    if (scrollType === 'bless' && CONFIG.BLESS_ENHANCE_TABLE[level]) {
      table = CONFIG.BLESS_ENHANCE_TABLE;
    }

    var entry = table[level];
    if (!entry) {
      return { success: false, destroyed: false, maintained: true, message: '強化失敗，等級不變', newEnhance: level };
    }

    var successRate = entry[0];
    var destroyRate = entry[1];
    var maintainRate = entry[2];

    var roll2 = RNG.random();

    if (roll2 < successRate) {
      newLevel = level + 1;
      success = true;
      message = '強化成功！（+' + level + '→+' + newLevel + '）';
    } else if (roll2 < successRate + destroyRate) {
      destroyed = true;
      newLevel = 0;
      message = '裝備碎裂！（強化等級歸零）';
    } else if (roll2 < successRate + destroyRate + maintainRate) {
      maintained = true;
      message = '強化失敗，等級不變（+' + level + '）';
    } else {
      newLevel = Math.max(0, level - 1);
      message = '強化失敗，等級 -1（+' + level + '→+' + newLevel + '）';
    }

    return {
      success: success,
      destroyed: destroyed,
      maintained: maintained,
      message: message,
      newEnhance: newLevel
    };
  }

  function washAffixes(item, washType, lockedAffixIndex) {
    if (!item || !item.affixes) {
      return { success: false, newAffixes: [], cost: 0 };
    }

    var tier = item.tier;
    var costs = CONFIG.WASH_COSTS[tier];
    if (!costs) {
      return { success: false, newAffixes: item.affixes, cost: 0 };
    }

    var cost = costs[washType] || costs.full;
    var newAffixes = [];
    var rng = RNG.random;

    if (washType === 'full') {
      var countRange = CONFIG.AFFIX_COUNT[tier] || [1, 1];
      var count = Math.floor(rng() * (countRange[1] - countRange[0] + 1)) + countRange[0];
      var allPos = CONFIG.AFFIX_NORMAL.concat(CONFIG.AFFIX_RARE, CONFIG.AFFIX_EPIC);
      var negPool = CONFIG.AFFIX_NEGATIVE;
      var usedIds = {};

      for (var i = 0; i < count; i++) {
        var affixDef = _pickUnique(allPos, usedIds, rng);
        if (!affixDef) break;
        usedIds[affixDef.id] = true;
        var val = rng() * (affixDef.maxVal - affixDef.minVal) + affixDef.minVal;
        val = Math.round(val * 10) / 10;
        newAffixes.push({ id: affixDef.id, name: affixDef.name, desc: affixDef.desc, value: val, negative: false });

        if (rng() < 0.35) {
          var negDef = _pickUnique(negPool, usedIds, rng);
          if (negDef) {
            usedIds[negDef.id] = true;
            var nv = rng() * (negDef.maxVal - negDef.minVal) + negDef.minVal;
            nv = Math.round(nv * 10) / 10;
            newAffixes.push({ id: negDef.id, name: negDef.name, desc: negDef.desc, value: nv, negative: true });
          }
        }
      }
    } else if (washType === 'single') {
      if (item.affixes.length === 0) {
        return { success: false, newAffixes: [], cost: 0 };
      }
      var idx = Math.floor(rng() * item.affixes.length);
      var allPool = CONFIG.AFFIX_NORMAL.concat(CONFIG.AFFIX_RARE, CONFIG.AFFIX_EPIC, CONFIG.AFFIX_NEGATIVE);
      var def = allPool[Math.floor(rng() * allPool.length)];
      var v = rng() * (def.maxVal - def.minVal) + def.minVal;
      v = Math.round(v * 10) / 10;
      var isNeg = def.id && CONFIG.AFFIX_NEGATIVE.some(function(n) { return n.id === def.id; });

      newAffixes = item.affixes.slice();
      newAffixes[idx] = { id: def.id, name: def.name, desc: def.desc, value: v, negative: isNeg };
    } else if (washType === 'lock') {
      if (lockedAffixIndex == null || lockedAffixIndex < 0 || lockedAffixIndex >= item.affixes.length) {
        return { success: false, newAffixes: item.affixes, cost: 0 };
      }
      var locked = item.affixes[lockedAffixIndex];
      var numToRoll = item.affixes.length - 1;
      var allPool2 = CONFIG.AFFIX_NORMAL.concat(CONFIG.AFFIX_RARE, CONFIG.AFFIX_EPIC, CONFIG.AFFIX_NEGATIVE);
      var usedIds2 = {};
      usedIds2[locked.id] = true;

      newAffixes = [];
      newAffixes[lockedAffixIndex] = locked;

      for (var j = 0; j < numToRoll; j++) {
        var d = _pickUnique(allPool2, usedIds2, rng);
        if (!d) break;
        usedIds2[d.id] = true;
        var val2 = rng() * (d.maxVal - d.minVal) + d.minVal;
        val2 = Math.round(val2 * 10) / 10;
        var isN = CONFIG.AFFIX_NEGATIVE.some(function(n) { return n.id === d.id; });
        newAffixes.push({ id: d.id, name: d.name, desc: d.desc, value: val2, negative: isN });
      }
    }

    return { success: true, newAffixes: newAffixes, cost: cost };
  }

  function _pickUnique(pool, usedIds, rng) {
    var attempts = 0;
    while (attempts < 30) {
      var idx = Math.floor(rng() * pool.length);
      var a = pool[idx];
      if (!usedIds[a.id]) return a;
      attempts++;
    }
    return null;
  }

  function getEnhanceBonus(level, slot, tier) {
    return InventorySystem.getEnhanceBonus(level, slot, tier);
  }

  function getEnhanceATKBonus(level) {
    return InventorySystem.getEnhanceATKBonus(level);
  }

  function canEnhance(item, gold) {
    if (!item) return false;
    var level = item.enhance || 0;
    if (level >= CONFIG.ENHANCE_MAX) return false;
    if (gold != null && gold < CONFIG.ENHANCE_COST) return false;
    return true;
  }

  return {
    enhance: enhance,
    washAffixes: washAffixes,
    getEnhanceBonus: getEnhanceBonus,
    getEnhanceATKBonus: getEnhanceATKBonus,
    canEnhance: canEnhance
  };
})();
