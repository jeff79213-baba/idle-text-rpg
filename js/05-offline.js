// 05-offline.js — Offline Earnings Settlement System

const OfflineSystem = (() => {

  function calculateOfflineEarnings(lastTs, charData) {
    var now = Date.now();
    var elapsed = Math.floor((now - lastTs) / 1000);
    if (elapsed <= 0) {
      return { gold: 0, exp: 0, training: {}, kills: 0, drops: [], duration: 0 };
    }
    elapsed = Math.min(elapsed, CONFIG.OFFLINE_MAX_SEC);
    var offlineHours = elapsed / 3600;
    var eff = CONFIG.OFFLINE_EFFICIENCY;

    var mapId = charData.map || 'sugar_forest';
    var stage = charData.stage || 1;
    var diff = charData.difficulty || 0;

    // Gold
    var goldRange = CONFIG.MAP_GOLD_RANGE[mapId] || [5, 15];
    var avgGoldPerKill = (goldRange[0] + goldRange[1]) / 2;
    var killRate = _estimateKillRate(charData);
    var kills = Math.floor(killRate * elapsed);
    var rawGold = kills * avgGoldPerKill;
    var gold = Math.floor(rawGold * eff);

    // EXP
    var baseExp = CONFIG.MAP_BASE_EXP[mapId] || 5;
    var diffExpMult = CONFIG.DIFF_EXP_MULT[diff] || 1;
    var exp = Math.floor(kills * baseExp * diffExpMult * eff);

    // Training
    var training = {};
    var weapon = charData.equippedWeapon;
    if (weapon && weapon.pentad) {
      var tierMult = CONFIG.TIER_MULTIPLIER[weapon.tier] || 1.0;
      var pentadKeys = ['weight', 'sharpness', 'accuracy', 'flexibility', 'counter'];
      pentadKeys.forEach(function(key) {
        var val = weapon.pentad[key] || 0;
        if (val <= 0) return;
        var amount = val * tierMult * offlineHours * eff;
        if (CONFIG.PENTAD_MAP[key] === 'accuracy') {
          _addTraining(training, 'dex', amount * CONFIG.ACCURACY_EFFICIENCY);
          _addTraining(training, 'int', amount * CONFIG.ACCURACY_EFFICIENCY);
        } else if (Array.isArray(CONFIG.PENTAD_MAP[key])) {
          CONFIG.PENTAD_MAP[key].forEach(function(stat) {
            _addTraining(training, stat, amount / CONFIG.PENTAD_MAP[key].length);
          });
        } else {
          _addTraining(training, CONFIG.PENTAD_MAP[key], amount);
        }
      });
    }

    // Drops
    var drops = _simulateDrops(charData, kills);

    return {
      gold: gold,
      exp: exp,
      training: training,
      kills: kills,
      drops: drops,
      duration: elapsed
    };
  }

  function _addTraining(obj, stat, amount) {
    if (!obj[stat]) obj[stat] = 0;
    obj[stat] += amount;
  }

  function _estimateKillRate(charData) {
    var weapon = charData.equippedWeapon;
    var atk = charData.atk || 10;
    if (weapon) {
      atk += InventorySystem.calculateWeaponATK(weapon);
    }
    var armors = charData.equippedArmors || {};
    atk = Math.max(atk, 1);

    var mapId = charData.map || 'sugar_forest';
    var stage = charData.stage || 1;
    var monsterIds = GAME_DATA.STAGE_CONFIG[mapId] && GAME_DATA.STAGE_CONFIG[mapId][stage];
    if (!monsterIds || monsterIds.length === 0) return 0.1;

    var totalHp = 0;
    monsterIds.forEach(function(mid) {
      var m = GAME_DATA.MONSTER_MAP[mid];
      if (m) totalHp += m.hp;
    });
    var avgHp = totalHp / monsterIds.length;
    var hitsToKill = Math.max(avgHp / atk, 0.5);
    var atkSpeed = CONFIG.BASE_ATK_SPEED + (charData.dex || 0) * CONFIG.ATK_SPEED_PER_DEX;
    var killsPerSec = atkSpeed / hitsToKill;
    return killsPerSec;
  }

  function _simulateDrops(charData, kills) {
    var mapId = charData.map || 'sugar_forest';
    var dropTable = GAME_DATA.DROP_TABLES[mapId];
    if (!dropTable) return [];

    var stage = charData.stage || 1;
    var monsterIds = GAME_DATA.STAGE_CONFIG[mapId] && GAME_DATA.STAGE_CONFIG[mapId][stage];
    if (!monsterIds || monsterIds.length === 0) return [];

    var drops = [];
    var diff = charData.difficulty || 0;
    var diffDropMult = CONFIG.DIFF_DROP_MULT[diff] || 1;
    var simulatedKills = Math.min(kills, 1000);

    for (var i = 0; i < simulatedKills; i++) {
      var mid = monsterIds[i % monsterIds.length];
      var table = dropTable[mid];
      if (!table) continue;

      if (table.guaranteed) {
        table.guaranteed.forEach(function(g) {
          if (g.type === 'gold') return;
          drops.push({ type: g.type });
        });
      }

      if (table.drops) {
        table.drops.forEach(function(d) {
          if (RNG.chance(d.rate * diffDropMult)) {
            drops.push({ type: d.type, tier: d.tier, cat: d.cat, slot: d.slot });
          }
        });
      }
    }

    return drops;
  }

  function writeCheckpoint(slot) {
    try {
      localStorage.setItem(
        SaveSystem.CHECKPOINT_TS_KEY + slot,
        String(Date.now())
      );
    } catch (e) { /* quota exceeded, silent */ }
  }

  function writeCheckpointMap(slot, mapId) {
    try {
      localStorage.setItem(
        SaveSystem.CHECKPOINT_MAP_KEY + slot,
        mapId
      );
    } catch (e) { /* quota exceeded, silent */ }
  }

  function readCheckpointTs(slot) {
    var v = localStorage.getItem(SaveSystem.CHECKPOINT_TS_KEY + slot);
    return v ? parseInt(v, 10) : 0;
  }

  function readCheckpointMap(slot) {
    return localStorage.getItem(SaveSystem.CHECKPOINT_MAP_KEY + slot) || null;
  }

  function clearCheckpoint(slot) {
    localStorage.removeItem(SaveSystem.CHECKPOINT_TS_KEY + slot);
    localStorage.removeItem(SaveSystem.CHECKPOINT_MAP_KEY + slot);
  }

  function showOfflineReport(earnings) {
    if (!earnings || earnings.duration <= 0) {
      return '沒有離線收益（離線時間太短或剛上線）';
    }

    var dur = earnings.duration;
    var h = Math.floor(dur / 3600);
    var m = Math.floor((dur % 3600) / 60);
    var s = dur % 60;
    var lines = [];
    lines.push('【離線收益報告】');
    lines.push('離線時間：' + h + '時' + m + '分' + s + '秒');
    lines.push('擊殺數：' + earnings.kills);

    if (earnings.gold > 0) {
      lines.push('金幣：+' + _fmtNum(earnings.gold));
    }
    if (earnings.exp > 0) {
      lines.push('經驗：+' + _fmtNum(earnings.exp));
    }

    var tKeys = Object.keys(earnings.training);
    if (tKeys.length > 0) {
      lines.push('訓練值：');
      tKeys.forEach(function(k) {
        var v = earnings.training[k];
        if (v > 0.01) {
          lines.push('  ' + _statName(k) + ' +' + v.toFixed(2));
        }
      });
    }

    if (earnings.drops.length > 0) {
      lines.push('掉落物 ×' + earnings.drops.length);
    }

    return lines.join('\n');
  }

  function _statName(key) {
    var names = { str: '力量', dex: '敏捷', int: '智力', luck: '運氣' };
    return names[key] || key;
  }

  function _fmtNum(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return String(n);
  }

  return {
    calculateOfflineEarnings: calculateOfflineEarnings,
    writeCheckpoint: writeCheckpoint,
    writeCheckpointMap: writeCheckpointMap,
    readCheckpointTs: readCheckpointTs,
    readCheckpointMap: readCheckpointMap,
    clearCheckpoint: clearCheckpoint,
    showOfflineReport: showOfflineReport
  };
})();
