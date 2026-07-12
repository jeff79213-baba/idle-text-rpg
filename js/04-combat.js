const CombatSystem = (function () {

    var SKILL_TIER_BASE = { 1: 10, 2: 25, 3: 50, 4: 100, 5: 200 };
    var SKILL_TIER_MULT = { 1: 1.0, 2: 1.2, 3: 1.5, 4: 1.8, 5: 2.2 };

    var BOSS_DEBUFFS = {
        sugar_forest: {
            phase1: { type: 'poison', value: 5, duration: 5 },
            phase2: { type: 'damageDown', value: 0.3, duration: 999 }
        },
        rust_machine: {
            phase1: { type: 'normalAtkDown', value: 0.8, duration: 8 },
            phase2: { type: 'thorns', value: 0.1, duration: 999 }
        },
        ice_fire_lake: {
            phase1: { type: 'freeze', value: 0.5, duration: 6 },
            phase2: { type: 'mpDrain', value: 5, duration: 999 }
        },
        thunder_town: {
            phase1: { type: 'stun', value: 0.3, duration: 4 },
            phase2: { type: 'critSelfDmg', value: 0.08, duration: 999 }
        },
        gravity_island: {
            phase1: { type: 'slow', value: 0.4, duration: 6 },
            phase2: { type: 'defDown', value: 0.5, duration: 999 }
        }
    };

    var WEAPON_TEXT = {
        '\u5200': {
            normal: ['\u4F60\u631B\u5200\u659C\u5411{target}\uFF01', '\u4F60\u8205\u5200\u52C8\u5411{target}\uFF01', '\u4F60\u4E00\u5200\u780D\u5411{target}\uFF01'],
            skill: '\u4F60\u631B\u8205{skill}\uFF0C\u5283\u51FA\u4E00\u9053\u4E03\u5F69\u5F13\u5149\uFF01',
            miss: '\u4F60\u631B\u5200\u843D\u7A7A\u4E86\uFF01'
        },
        '\u528A': {
            normal: ['\u4F60\u6301\u528A\u523A\u5411{target}\uFF01', '\u4F60\u631B\u528A\u659C\u5411{target}\uFF01', '\u4F60\u4EE5\u528A\u6280\u653B\u6483{target}\uFF01'],
            skill: '\u4F60\u4F7F\u51FA{skill}\uFF0C\u523A\u7A7F\u6575\u4EBA\u7684\u9632\u5B89\uFF01',
            miss: '\u4F60\u7684\u528A\u523A\u504F\u4E86\uFF01'
        },
        '\u6756': {
            normal: ['\u4F60\u4EE5\u6CD5\u6756\u6572\u6483{target}\uFF01', '\u4F60\u7528\u6CD5\u6756\u731B\u6483{target}\uFF01'],
            skill: '\u4F60\u541F\u5531{skill}\uFF0C\u5F37\u5927\u9B54\u529B\u50FE\u6CF0\u800C\u51FA\uFF01',
            miss: '\u9B54\u6CD5\u504F\u96E2\u4E86\u76EE\u6A19\uFF01'
        },
        '\u5F13': {
            normal: ['\u4F60\u5F35\u5F13\u5C04\u5411{target}\uFF01', '\u4F60\u653E\u7BAD\u5C04\u5411{target}\uFF01'],
            skill: '\u4F60\u62C9\u6EFF\u5F13\u5F26\uFF0C{skill}\u76F4\u53D6\u6575\u4EBA\u8981\u5BB3\uFF01',
            miss: '\u7BAD\u77E2\u5F9E{target}\u65C1\u8EAB\u98DB\u904E\uFF01'
        },
        '\u5315\u9996': {
            normal: ['\u4F60\u7528\u5315\u9996\u5FEB\u901F\u5212\u5411{target}\uFF01', '\u4F60\u4EE5\u5315\u9996\u523A\u5411{target}\uFF01'],
            skill: '\u4F60\u65BD\u5C55{skill}\uFF01\u8EAB\u5F71\u5982\u5E7B\uFF01',
            miss: '\u5315\u9996\u5283\u904E\u7A7A\u6C23\uFF01'
        },
        '_default': {
            normal: ['\u4F60\u5411{target}\u767A\u52D5\u653B\u6483\uFF01'],
            skill: '\u4F60\u4F7F\u51FA{skill}\uFF01',
            miss: '\u653B\u6483\u843D\u7A7A\u4E86\uFF01'
        }
    };

    function clamp(v, lo, hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    function rand() {
        return Math.random();
    }

    function pick(arr) {
        return arr[Math.floor(rand() * arr.length)];
    }

    function getConfigValue(path, fallback) {
        try {
            var parts = path.split('.');
            var obj = window;
            for (var i = 0; i < parts.length; i++) {
                if (obj == null) return fallback;
                obj = obj[parts[i]];
            }
            return obj != null ? obj : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function aggregateAffixes(equipment) {
        var result = {
            critBonus: 0,
            critMultBonus: 0,
            counterBonus: 0,
            multiplier: 1.0,
            accuracyBonus: 0,
            hasCounterEquip: false
        };
        if (!equipment) return result;
        var slots = Object.keys(equipment);
        for (var i = 0; i < slots.length; i++) {
            var slot = equipment[slots[i]];
            if (!slot || !slot.affixes) continue;
            for (var j = 0; j < slot.affixes.length; j++) {
                var a = slot.affixes[j];
                if (a.type === 'critRate') result.critBonus += a.value;
                else if (a.type === 'critDmg') result.critMultBonus += a.value;
                else if (a.type === 'counter') {
                    result.counterBonus += a.value;
                    result.hasCounterEquip = true;
                }
                else if (a.type === 'damage') result.multiplier *= (1 + a.value);
                else if (a.type === 'accuracy') result.accuracyBonus += a.value;
            }
        }
        return result;
    }

    function calculatePlayerStats(charData) {
        var equip = charData.equipment || {};
        var weapon = equip.weapon || {};
        var baseATK = weapon.atk || 0;
        var enhanceLevel = weapon.enhanceLevel || 0;
        var enhancePerLevel = getConfigValue('CONFIG.Combat.ENHANCE_ATK_PER_LEVEL', 5);
        var weaponATK = baseATK + enhanceLevel * enhancePerLevel;
        var weaponTier = weapon.tier || 1;
        var weaponCat = weapon.category || '_default';

        var totalDEF = 0;
        var armorSlots = ['head', 'body', 'legs', 'feet', 'accessory'];
        var defEnhancePerLevel = getConfigValue('CONFIG.Combat.ENHANCE_DEF_PER_LEVEL', 3);
        for (var i = 0; i < armorSlots.length; i++) {
            var slot = equip[armorSlots[i]];
            if (!slot) continue;
            totalDEF += (slot.def || 0) + (slot.enhanceLevel || 0) * defEnhancePerLevel;
        }

        var str = charData.str || 0;
        var dex = charData.dex || 0;
        var intStat = charData.int || 0;
        var luck = charData.luck || 0;
        var accuracy = charData.accuracy || 0;

        var affixes = aggregateAffixes(equip);

        var avgMonsterDodge = getConfigValue('CONFIG.Combat.AVG_MONSTER_DODGE', 0.1);
        var hitRate = clamp(0.95 + accuracy * 0.003 + affixes.accuracyBonus - avgMonsterDodge, 0.20, 1.0);
        var critRate = clamp(0.05 + luck * 0.005 + affixes.critBonus, 0, 0.80);
        var critMult = 1.5 + affixes.critMultBonus;
        var atkSpeed = clamp(1.0 + dex * 0.005, 1.0, 3.0);
        var mpPerSec = 20 + intStat * 0.5;
        var counterCap = affixes.hasCounterEquip ? 0.50 : 0.30;
        var counterRate = clamp(luck * 0.005 + affixes.counterBonus, 0, counterCap);

        var buffs = charData.buffs || [];
        var buffATKBonus = 0;
        var buffDEFBonus = 0;
        var buffSpeedMult = 1.0;
        var buffDamageMult = 1.0;
        var normalAtkReduction = 0;
        var allDamageReduction = 0;
        var hasStun = false;
        var hasFreeze = false;
        var poisonDPS = 0;
        var mpDrainPS = 0;
        var reflectRate = 0;
        var selfCritChance = 0;

        for (var b = 0; b < buffs.length; b++) {
            var buff = buffs[b];
            switch (buff.type) {
                case 'atkUp': buffATKBonus += buff.value; break;
                case 'defUp': buffDEFBonus += buff.value; break;
                case 'speedUp': buffSpeedMult += buff.value; break;
                case 'damageUp': buffDamageMult *= (1 + buff.value); break;
                case 'damageDown': allDamageReduction = Math.max(allDamageReduction, buff.value); break;
                case 'normalAtkDown': normalAtkReduction = Math.max(normalAtkReduction, buff.value); break;
                case 'freeze': hasFreeze = true; buffSpeedMult *= (1 - buff.value); break;
                case 'slow': buffSpeedMult *= (1 - buff.value); break;
                case 'stun': hasStun = true; break;
                case 'poison': poisonDPS += buff.value; break;
                case 'mpDrain': mpDrainPS += buff.value; break;
                case 'thorns': reflectRate += buff.value; break;
                case 'critSelfDmg': selfCritChance += buff.value; break;
                case 'defDown': buffDEFBonus -= totalDEF * buff.value; break;
            }
        }

        var finalATK = weaponATK + buffATKBonus;
        var finalDEF = Math.max(0, totalDEF + buffDEFBonus);
        var finalAtkSpeed = clamp(atkSpeed * buffSpeedMult, 0.5, 5.0);
        var finalNormalDmgMult = (1 - normalAtkReduction) * (1 - allDamageReduction);
        var finalAllDmgMult = (1 - allDamageReduction);

        return {
            weaponATK: finalATK,
            rawWeaponATK: weaponATK,
            totalDEF: finalDEF,
            hitRate: hitRate,
            critRate: critRate,
            critMult: critMult,
            atkSpeed: finalAtkSpeed,
            mpPerSec: mpPerSec,
            counterRate: counterRate,
            weaponTier: weaponTier,
            weaponCat: weaponCat,
            affixMultiplier: affixes.multiplier,
            buffDamageMult: buffDamageMult,
            normalAtkDmgMult: finalNormalDmgMult,
            allDmgMult: finalAllDmgMult,
            buffATKBonus: buffATKBonus,
            hasStun: hasStun,
            hasFreeze: hasFreeze,
            poisonDPS: poisonDPS,
            mpDrainPS: mpDrainPS,
            reflectRate: reflectRate,
            selfCritChance: selfCritChance,
            str: str,
            int: intStat
        };
    }

    function calcNormalDmgBase(stats) {
        return stats.rawWeaponATK + stats.str * 0.01;
    }

    function calcNormalDmgFinal(stats) {
        var base = calcNormalDmgBase(stats);
        return Math.max(base * stats.affixMultiplier * stats.buffDamageMult * stats.normalAtkDmgMult, 1);
    }

    function calcSkillDmgFinal(stats, skill) {
        var tierBase = SKILL_TIER_BASE[skill.tier || 1] || 10;
        var tierMult = SKILL_TIER_MULT[stats.weaponTier] || 1.0;
        var dmg = (stats.rawWeaponATK + tierBase) * tierMult * (1 + stats.int * 0.01) * stats.affixMultiplier * stats.buffDamageMult * stats.allDmgMult;
        return Math.max(dmg, 1);
    }

    function chooseSkill(charData, stats) {
        if (charData.lockedSkill) {
            var skills = charData.skills || [];
            for (var i = 0; i < skills.length; i++) {
                if (skills[i].id === charData.lockedSkill) {
                    if (skills[i].cooldown <= 0 && charData.mp >= (skills[i].mpCost || 0)) {
                        return skills[i];
                    }
                    return null;
                }
            }
            return null;
        }

        var best = null;
        var bestScore = -1;
        var allSkills = charData.skills || [];
        for (var j = 0; j < allSkills.length; j++) {
            var s = allSkills[j];
            if (s.cooldown > 0) continue;
            if (charData.mp < (s.mpCost || 0)) continue;
            var score = calcSkillDmgFinal(stats, s);
            if (score > bestScore) {
                bestScore = score;
                best = s;
            }
        }
        return best;
    }

    function getSkillName(skill) {
        if (GAME_DATA && GAME_DATA.SKILLS && GAME_DATA.SKILLS[skill.id]) {
            return GAME_DATA.SKILLS[skill.id].name || skill.name || skill.id;
        }
        return skill.name || skill.id || '\u653B\u6483';
    }

    function handleMonsterDeath(monster, result, callback) {
        if (monster._dead) return;
        monster._dead = true;
        result.killedMonsters.push({
            id: monster.id,
            name: monster.name,
            isBoss: !!monster.isBoss
        });

        var dropTable = monster.drops || [];
        if (dropTable.length === 0 && GAME_DATA && GAME_DATA.DROPS && GAME_DATA.DROPS[monster.id]) {
            dropTable = GAME_DATA.DROPS[monster.id];
        }
        for (var d = 0; d < dropTable.length; d++) {
            var drop = dropTable[d];
            if (rand() < (drop.rate || 0)) {
                var minQ = drop.minQty || 1;
                var maxQ = drop.maxQty || 1;
                var qty = Math.floor(rand() * (maxQ - minQ + 1)) + minQ;
                var itemName = drop.itemId;
                if (GAME_DATA && GAME_DATA.ITEMS && GAME_DATA.ITEMS[drop.itemId]) {
                    itemName = GAME_DATA.ITEMS[drop.itemId].name || drop.itemId;
                }
                var dropInfo = { itemId: drop.itemId, name: itemName, qty: qty };
                result.drops.push(dropInfo);
                if (callback) callback({ type: 'drop', item: dropInfo });
            }
        }

        if (callback) callback({
            type: 'kill',
            monsterId: monster.id,
            monsterName: monster.name,
            isBoss: !!monster.isBoss
        });
    }

    function applyBossDebuffs(monster, charData, result) {
        if (!monster.isBoss) return;
        var mapId = charData.currentMap;
        var debuffDefs = BOSS_DEBUFFS[mapId];
        if (!debuffDefs) return;

        var hpPct = monster.hp / monster.maxHp;
        if (!monster.bossPhase) monster.bossPhase = 0;

        if (hpPct <= 0.30 && monster.bossPhase < 2) {
            monster.bossPhase = 2;
            var debuff2 = debuffDefs.phase2;
            if (debuff2) {
                if (!charData.buffs) charData.buffs = [];
                charData.buffs.push({
                    type: debuff2.type,
                    value: debuff2.value,
                    duration: debuff2.duration,
                    source: 'boss_phase2'
                });
                result.logEntries.push('\u3010\u7D55\u5883\u968E\u6BB5\u3011' + monster.name + '\u91CB\u653E\u4E86\u5F37\u529B\u8ACB\u54AA\uFF01');
            }
        } else if (hpPct <= 0.70 && hpPct > 0.30 && monster.bossPhase < 1) {
            monster.bossPhase = 1;
            var debuff1 = debuffDefs.phase1;
            if (debuff1) {
                if (!charData.buffs) charData.buffs = [];
                charData.buffs.push({
                    type: debuff1.type,
                    value: debuff1.value,
                    duration: debuff1.duration,
                    source: 'boss_phase1'
                });
                result.logEntries.push('\u3010\u5F31\u9EDE\u968E\u6BB5\u3011' + monster.name + '\u65BD\u52A0\u4E86\u7570\u5E38\u72B6\u614B\uFF01');
            }
        }
    }

    function applyPlayerEffects(charData, stats, dt, result) {
        if (stats.poisonDPS > 0) {
            var poisonDmg = stats.poisonDPS * dt;
            charData.hp -= poisonDmg;
            result.damageTaken += poisonDmg;
        }
        if (stats.mpDrainPS > 0) {
            var drain = Math.min(charData.mp, stats.mpDrainPS * dt);
            charData.mp -= drain;
        }
        if (stats.selfCritChance > 0 && rand() < stats.selfCritChance * dt) {
            var selfDmg = Math.max(stats.rawWeaponATK * 0.05, 1);
            charData.hp -= selfDmg;
            result.logEntries.push('\u66B4\u8D70\uFF01\u4F60\u53D7\u5230' + Math.floor(selfDmg) + '\u9EDE\u81EA\u50B7\uFF01');
        }
    }

    function updateBuffDurations(arr, dt) {
        if (!arr) return;
        for (var i = arr.length - 1; i >= 0; i--) {
            arr[i].duration -= dt;
            if (arr[i].duration <= 0) {
                arr.splice(i, 1);
            }
        }
    }

    function getBattleDescription(weaponCat, skillName, damage, isCrit) {
        var textSet = WEAPON_TEXT[weaponCat] || WEAPON_TEXT['_default'];
        var baseText;
        if (skillName) {
            baseText = textSet.skill.replace('{skill}', skillName);
        } else {
            baseText = pick(textSet.normal).replace('{target}', '\u6575\u4EBA');
        }
        var dmgText = '\u9020\u6210' + Math.floor(damage) + '\u9EDE\u50B7\u5BB3\uFF01';
        if (isCrit) {
            return '\u66B4\u64CA\uFF01' + baseText + dmgText;
        }
        return baseText + dmgText;
    }

    function getMonsterAttackDescription(monsterName) {
        return monsterName + '\u5411\u4F60\u767A\u52D5\u653B\u6483\uFF01';
    }

    function processTick(charData, monsters, dt, callback) {
        var result = {
            damageDealt: 0,
            damageTaken: 0,
            killedMonsters: [],
            drops: [],
            logEntries: [],
            stageCleared: false,
            playerDied: false
        };

        if (!charData || !monsters || monsters.length === 0) return result;
        if (charData.hp <= 0) {
            result.playerDied = true;
            return result;
        }

        if (!charData.buffs) charData.buffs = [];

        var stats = calculatePlayerStats(charData);

        if (charData.atkTimer == null) charData.atkTimer = 0;
        charData.atkTimer -= dt;

        if (charData.atkTimer <= 0) {
            charData.atkTimer = 1.0 / stats.atkSpeed;

            var skipTurn = false;
            if (stats.hasStun && rand() < 0.5) {
                result.logEntries.push('\u4F60\u88AB\u7729\u660F\u4E86\uFF0C\u7121\u6CD5\u884C\u52D5\uFF01');
                skipTurn = true;
            }
            if (stats.hasFreeze && rand() < 0.3) {
                result.logEntries.push('\u4F60\u88AB\u51BB\u7D50\u4E86\uFF0C\u52D5\u4F5C\u8B93\u6162\uFF01');
                skipTurn = true;
            }

            if (!skipTurn) {
                var skill = chooseSkill(charData, stats);
                var target = null;
                for (var t = 0; t < monsters.length; t++) {
                    if (monsters[t].hp > 0) { target = monsters[t]; break; }
                }

                if (target) {
                    if (skill) {
                        charData.mp -= skill.mpCost || 0;
                        skill.cooldown = skill.maxCooldown || 3;
                        var skillName = getSkillName(skill);
                        var skillDmg = calcSkillDmgFinal(stats, skill);
                        target.hp -= skillDmg;
                        result.damageDealt += skillDmg;
                        result.logEntries.push(getBattleDescription(stats.weaponCat, skillName, skillDmg, false));
                        if (callback) callback({
                            type: 'skill',
                            damage: skillDmg,
                            target: target.name,
                            skill: skillName,
                            isCrit: false
                        });
                    } else {
                        if (rand() > stats.hitRate) {
                            var missText = WEAPON_TEXT[stats.weaponCat] || WEAPON_TEXT['_default'];
                            result.logEntries.push(missText.miss || '\u653B\u6483\u843D\u7A7A\u4E86\uFF01');
                            if (callback) callback({ type: 'miss', target: target.name });
                        } else {
                            var isCrit = rand() < stats.critRate;
                            var normalDmg = calcNormalDmgBase(stats);
                            if (isCrit) normalDmg *= stats.critMult;
                            normalDmg *= stats.affixMultiplier * stats.buffDamageMult * stats.normalAtkDmgMult;
                            normalDmg = Math.max(normalDmg, 1);
                            target.hp -= normalDmg;
                            result.damageDealt += normalDmg;
                            result.logEntries.push(getBattleDescription(stats.weaponCat, null, normalDmg, isCrit));
                            if (callback) callback({
                                type: 'attack',
                                damage: normalDmg,
                                isCrit: isCrit,
                                target: target.name
                            });
                        }
                    }
                }
            }
        }

        charData.mp = Math.min(charData.maxMp || 100, charData.mp + stats.mpPerSec * dt);

        var skills = charData.skills || [];
        for (var si = 0; si < skills.length; si++) {
            if (skills[si].cooldown > 0) {
                skills[si].cooldown = Math.max(0, skills[si].cooldown - dt);
            }
        }
        if (charData.potionCooldown > 0) {
            charData.potionCooldown = Math.max(0, charData.potionCooldown - dt);
        }
        if (charData.counterCooldown > 0) {
            charData.counterCooldown = Math.max(0, charData.counterCooldown - dt);
        }

        for (var mi = 0; mi < monsters.length; mi++) {
            var m = monsters[mi];
            if (m.hp <= 0) continue;

            if (m.cooldown == null) m.cooldown = 0;
            m.cooldown -= dt;

            if (m.cooldown <= 0) {
                m.cooldown = m.attackInterval || 1.0;

                var monsterSkip = false;
                if (stats.hasStun && rand() < 0.3) {
                    result.logEntries.push(m.name + '\u88AB\u7729\u660F\u4E86\uFF0C\u7121\u6CD5\u653B\u6483\uFF01');
                    monsterSkip = true;
                }

                if (!monsterSkip) {
                    var rawAtk = m.atk || 10;
                    var actualDmg = Math.max(rawAtk - stats.totalDEF, 1);
                    charData.hp -= actualDmg;
                    result.damageTaken += actualDmg;
                    result.logEntries.push(getMonsterAttackDescription(m.name));

                    if (stats.reflectRate > 0) {
                        var reflectDmg = actualDmg * stats.reflectRate;
                        m.hp -= reflectDmg;
                        result.logEntries.push('\u8349\u68D8\u53CD\u566C\uFF01' + m.name + '\u53D7\u5230' + Math.floor(reflectDmg) + '\u9EDE\u53CD\u5C04\u50B7\u5BB3\uFF01');
                    }

                    if (stats.counterRate > 0 && charData.counterCooldown <= 0) {
                        if (rand() < stats.counterRate) {
                            var counterDmg = calcNormalDmgFinal(stats);
                            m.hp -= counterDmg;
                            result.damageDealt += counterDmg;
                            charData.counterCooldown = 0.5;
                            result.logEntries.push('\u53CD\u6483\uFF01\u4F60\u5C0D' + m.name + '\u9020\u6210' + Math.floor(counterDmg) + '\u9EDE\u50B7\u5BB3\uFF01');
                            if (callback) callback({
                                type: 'counter',
                                damage: counterDmg,
                                target: m.name
                            });
                        }
                    }
                }
            }
        }

        for (var bi = 0; bi < monsters.length; bi++) {
            if (monsters[bi].hp > 0) {
                applyBossDebuffs(monsters[bi], charData, result);
            }
        }

        applyPlayerEffects(charData, stats, dt, result);

        updateBuffDurations(charData.buffs, dt);
        for (var ui = 0; ui < monsters.length; ui++) {
            if (monsters[ui].statusEffects) {
                updateBuffDurations(monsters[ui].statusEffects, dt);
            }
        }

        for (var di = 0; di < monsters.length; di++) {
            if (monsters[di].hp <= 0 && !monsters[di]._dead) {
                handleMonsterDeath(monsters[di], result, callback);
            }
        }

        if (charData.hp <= 0) {
            charData.hp = 0;
            result.playerDied = true;
            result.logEntries.push('\u4F60\u5DF2\u9635\u4EA1...');
            if (callback) callback({ type: 'death' });
        }

        if (!result.playerDied) {
            var allDead = true;
            for (var ci = 0; ci < monsters.length; ci++) {
                if (monsters[ci].hp > 0) { allDead = false; break; }
            }
            if (allDead) {
                result.stageCleared = true;
                result.logEntries.push('\u6226\u95D8\u52DD\u5229\uFF01');
                if (callback) callback({ type: 'stageClear' });
            }
        }

        return result;
    }

    return {
        calculatePlayerStats: calculatePlayerStats,
        processTick: processTick,
        getBattleDescription: getBattleDescription,
        getMonsterAttackDescription: getMonsterAttackDescription
    };

})();