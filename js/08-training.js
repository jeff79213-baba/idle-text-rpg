// 08-training.js — Pentad Training System

const TrainingSystem = (() => {

  function processTraining(charData, dt) {
    var weapon = charData.equippedWeapon;
    if (!weapon || !weapon.pentad) return;

    var tierMult = CONFIG.TIER_MULTIPLIER[weapon.tier] || 1.0;
    var pentadMap = CONFIG.PENTAD_MAP;
    var pentad = weapon.pentad;

    Object.keys(pentadMap).forEach(function(key) {
      var val = pentad[key] || 0;
      if (val <= 0) return;

      var trainingPerSec = val * tierMult / 3600;
      var gain = trainingPerSec * dt;

      var target = pentadMap[key];
      if (Array.isArray(target)) {
        target.forEach(function(stat) {
          var portion = gain * CONFIG.ACCURACY_EFFICIENCY;
          var dimReturn = getDiminishingReturn(
            charData.stats[stat] || 0,
            CONFIG.TRAINING_CAPS[charData.map] || 20
          );
          applyTrainingGain(charData, stat, portion * dimReturn);
        });
      } else {
        var dr = getDiminishingReturn(
          charData.stats[target] || 0,
          CONFIG.TRAINING_CAPS[charData.map] || 20
        );
        applyTrainingGain(charData, target, gain * dr);
      }
    });
  }

  function getTrainingSpeed(weapon, stat) {
    if (!weapon || !weapon.pentad) return 0;

    var tierMult = CONFIG.TIER_MULTIPLIER[weapon.tier] || 1.0;
    var pentadMap = CONFIG.PENTAD_MAP;
    var totalPerHour = 0;

    Object.keys(pentadMap).forEach(function(key) {
      var target = pentadMap[key];
      var val = weapon.pentad[key] || 0;
      var perHour = val * tierMult;

      if (Array.isArray(target)) {
        if (target.indexOf(stat) >= 0) {
          totalPerHour += perHour * CONFIG.ACCURACY_EFFICIENCY;
        }
      } else if (target === stat) {
        totalPerHour += perHour;
      }
    });

    return totalPerHour;
  }

  function getDiminishingReturn(current, cap) {
    if (cap <= 0) return 1.0;
    var ratio = current / cap;
    if (ratio < 0.5) return 1.0;
    if (ratio >= 1.0) return 0.0;
    return 1.0 - (ratio - 0.5) * 1.8;
  }

  function applyTrainingGain(charData, stat, amount) {
    if (amount <= 0) return;

    var cap = CONFIG.TRAINING_CAPS[charData.map] || 20;
    var current = charData.stats[stat] || 0;

    var globalCap = CONFIG.STAT_CAP;
    if (stat === 'luck') globalCap = CONFIG.LUCK_CAP;

    var effectiveCap = Math.min(cap, globalCap);
    var newVal = Math.min(current + amount, effectiveCap);
    charData.stats[stat] = Math.round(newVal * 100) / 100;
  }

  function checkLevelUp(charData) {
    var level = charData.lv || 1;
    var exp = charData.exp || 0;
    var leveledUp = false;

    while (level < CONFIG.MAX_LEVEL) {
      var needed = CONFIG.EXP_TABLE[level];
      if (needed == null) break;
      if (exp < needed) break;

      level++;
      charData.lv = level;
      charData.exp = exp - needed;

      charData.maxHp = (CONFIG.HP_BASE + level * CONFIG.HP_PER_LEVEL) +
        Math.floor((charData.stats.str || 0) / 10) * CONFIG.STR_HP_BONUS;
      charData.maxMp = (CONFIG.MP_BASE + level * CONFIG.MP_PER_LEVEL) +
        Math.floor((charData.stats.int || 0) / 10) * CONFIG.INT_MP_BONUS;
      charData.hp = charData.maxHp;
      charData.mp = charData.maxMp;

      leveledUp = true;
      exp = charData.exp;
    }

    if (!leveledUp && level < CONFIG.MAX_LEVEL) {
      var neededNow = CONFIG.EXP_TABLE[level];
      if (neededNow != null && charData.exp >= neededNow) {
        return checkLevelUp(charData);
      }
    }

    return leveledUp;
  }

  function getUnlocks(level) {
    var unlocks = [];
    var lu = CONFIG.LEVEL_UNLOCK;
    Object.keys(lu).forEach(function(lv) {
      if (level >= parseInt(lv, 10)) {
        unlocks.push(lu[lv]);
      }
    });
    return unlocks;
  }

  function isMapUnlocked(mapId, level) {
    var required = CONFIG.MAP_UNLOCK_LEVEL[mapId] || 1;
    return level >= required;
  }

  return {
    processTraining: processTraining,
    getTrainingSpeed: getTrainingSpeed,
    getDiminishingReturn: getDiminishingReturn,
    applyTrainingGain: applyTrainingGain,
    checkLevelUp: checkLevelUp,
    getUnlocks: getUnlocks,
    isMapUnlocked: isMapUnlocked
  };
})();
