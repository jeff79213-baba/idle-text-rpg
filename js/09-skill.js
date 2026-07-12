// 09-skill.js — Skill System

const SkillSystem = (() => {

  function learnSkill(charData, skillId) {
    if (!charData) return false;
    if (!charData.learnedSkills) charData.learnedSkills = [];

    if (charData.learnedSkills.indexOf(skillId) >= 0) return false;

    var skillDef = GAME_DATA.SKILL_MAP[skillId];
    if (!skillDef) return false;

    if (!isSkillUnlocked(charData, skillDef.tier)) return false;

    charData.learnedSkills.push(skillId);
    return true;
  }

  function getLearnedSkills(charData, weaponCat) {
    if (!charData || !charData.learnedSkills) return [];

    return charData.learnedSkills
      .map(function(id) { return GAME_DATA.SKILL_MAP[id]; })
      .filter(function(s) {
        if (!s) return false;
        if (weaponCat && s.cat !== weaponCat) return false;
        return true;
      });
  }

  function getSkillOrder(charData) {
    return charData.skillOrder || [];
  }

  function setSkillOrder(charData, orderedIds) {
    charData.skillOrder = orderedIds.slice();
  }

  function selectSkill(charData, currentMp, lockedSkill) {
    var cat = charData.weaponCat || null;
    var learned = getLearnedSkills(charData, cat);

    if (learned.length === 0) return null;

    if (lockedSkill) {
      var lockedDef = GAME_DATA.SKILL_MAP[lockedSkill];
      if (lockedDef) {
        var canUse = learned.some(function(s) { return s.id === lockedSkill; });
        if (canUse && currentMp >= lockedDef.mpCost) {
          return lockedSkill;
        }
      }
    }

    var order = getSkillOrder(charData);
    var ordered = [];
    if (order.length > 0) {
      order.forEach(function(id) {
        var def = GAME_DATA.SKILL_MAP[id];
        if (def) ordered.push(def);
      });
      learned.forEach(function(s) {
        if (order.indexOf(s.id) < 0) ordered.push(s);
      });
    } else {
      ordered = learned.slice();
    }

    ordered.sort(function(a, b) { return b.tier - a.tier; });

    var bestId = null;
    var bestTier = -1;

    for (var i = 0; i < ordered.length; i++) {
      var s = ordered[i];
      if (currentMp >= s.mpCost) {
        if (s.tier > bestTier) {
          bestTier = s.tier;
          bestId = s.id;
        }
      }
    }

    if (bestId) return bestId;

    var cheapest = null;
    var cheapestCost = Infinity;
    for (var j = 0; j < ordered.length; j++) {
      if (ordered[j].mpCost < cheapestCost) {
        cheapestCost = ordered[j].mpCost;
        cheapest = ordered[j];
      }
    }
    if (cheapest && currentMp >= cheapest.mpCost) {
      return cheapest.id;
    }

    return null;
  }

  function calculateSkillDamage(skill, weaponATK, intStat, weaponTier, affixBonus) {
    if (!skill) return 0;

    var tier = skill.tier || 0;
    var tierBase = CONFIG.SKILL_TIER_BASE[tier] || 0;
    var tierMult = CONFIG.SKILL_TIER_MULT[weaponTier] || 1.0;
    var intMod = 1 + (intStat || 0) * 0.01;
    var affix = affixBonus || 1.0;

    var damage = (weaponATK + tierBase) * tierMult * intMod * affix;
    return Math.max(1, Math.round(damage));
  }

  function getAvailableSkills(charData) {
    if (!charData) return [];
    var cat = charData.weaponCat || null;
    return getLearnedSkills(charData, cat);
  }

  function isSkillUnlocked(charData, tier) {
    var level = charData.lv || 1;
    var thresholds = [
      { tier: 0, reqLevel: 1 },
      { tier: 1, reqLevel: 5 },
      { tier: 2, reqLevel: 10 },
      { tier: 3, reqLevel: 11 },
      { tier: 4, reqLevel: 25 }
    ];

    for (var i = 0; i < thresholds.length; i++) {
      if (thresholds[i].tier === tier) {
        return level >= thresholds[i].reqLevel;
      }
    }
    return false;
  }

  function getSkillMpCost(skillId) {
    var def = GAME_DATA.SKILL_MAP[skillId];
    if (!def) return 0;
    return def.mpCost || 0;
  }

  function getSkillById(skillId) {
    return GAME_DATA.SKILL_MAP[skillId] || null;
  }

  return {
    learnSkill: learnSkill,
    getLearnedSkills: getLearnedSkills,
    getSkillOrder: getSkillOrder,
    setSkillOrder: setSkillOrder,
    selectSkill: selectSkill,
    calculateSkillDamage: calculateSkillDamage,
    getAvailableSkills: getAvailableSkills,
    isSkillUnlocked: isSkillUnlocked,
    getSkillMpCost: getSkillMpCost,
    getSkillById: getSkillById
  };
})();
