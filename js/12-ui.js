/* 12-ui.js — UI Rendering & Event Handling System */

const UI = {
  _toastTimer: null,
  _confirmResolve: null,
  _selectedEquipItem: null,
  _selectedWarehouseItem: null,
  _warehouseFilter: 'all',
  _warehouseSort: 'tier',
  _enhanceSlot: 'weapon',
  _washAffixIndex: -1,
  _washLocked: [],
  _skillEditorOpen: false,
  _settingsDraft: null,
  _lastUpdate: 0,

  /* ============================================================
     INIT
     ============================================================ */
  init() {
    this._bindGlobalEvents();
    this.showLoginScreen();
  },

  _bindGlobalEvents() {
    document.addEventListener('click', (e) => {
      if (e.target.id === 'btn-potion' || e.target.closest('#btn-potion')) {
        Game.usePotion();
        this.renderCombatTab();
        this.renderCharacterBar();
      }
    });
  },

  /* ============================================================
     LOGIN / CHARACTER SELECT
     ============================================================ */
  showLoginScreen() {
    const login = document.getElementById('login-screen');
    const gameUI = document.getElementById('game-screen');
    if (login) login.classList.remove('hidden');
    if (gameUI) { gameUI.classList.remove('visible'); gameUI.classList.add('hidden'); }

    const container = document.getElementById('char-slots');
    if (!container) return;
    container.innerHTML = '';

    for (let i = 0; i < 3; i++) {
      const save = SaveManager.load(i);
      const slot = document.createElement('div');
      slot.className = 'char-slot';

      if (save && save.chars && save.chars[i]) {
        const c = save.chars[i];
        const mapInfo = GAME_DATA?.maps?.[c.map];
        const mapName = mapInfo ? mapInfo.name : c.map;
        slot.innerHTML =
          '<div class="char-slot-info">' +
            '<div class="char-slot-name">' + this._esc(c.name) + '</div>' +
            '<div class="char-slot-class">' + this._className(c.class) + ' Lv.' + c.lv + '</div>' +
            '<div class="char-slot-map">' + mapName + ' 第' + c.stage + '關</div>' +
            '<div class="char-slot-gold">' + this._num(c.gold) + ' G</div>' +
          '</div>' +
          '<div class="char-slot-actions">' +
            '<button class="btn btn-primary btn-char-play" data-slot="' + i + '">進入遊戲</button>' +
            '<button class="btn btn-danger btn-char-delete" data-slot="' + i + '">刪除</button>' +
          '</div>';
      } else {
        slot.innerHTML =
          '<div class="char-slot-info">' +
            '<div class="char-slot-empty">空欄位</div>' +
          '</div>' +
          '<div class="char-slot-actions">' +
            '<button class="btn btn-primary btn-char-new" data-slot="' + i + '">新遊戲</button>' +
          '</div>';
      }
      container.appendChild(slot);
    }

    var self = this;
    container.querySelectorAll('.btn-char-play').forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        var slotIdx = parseInt(e.target.dataset.slot);
        var state = SaveManager.load(slotIdx);
        if (state) {
          Game.startGame(slotIdx, state);
        }
      });
    });

    container.querySelectorAll('.btn-char-new').forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        var slotIdx = parseInt(e.target.dataset.slot);
        self._showCharCreation(slotIdx);
      });
    });

    container.querySelectorAll('.btn-char-delete').forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        var slotIdx = parseInt(e.target.dataset.slot);
        self.showConfirm('確定要刪除此角色嗎？此操作無法復原！', function() {
          SaveManager.delete(slotIdx);
          self.showLoginScreen();
        });
      });
    });
  },

  _showCharCreation(slot) {
    var self = this;
    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'modal-char-create';
    overlay.innerHTML =
      '<div class="modal-box">' +
        '<h2>建立新角色</h2>' +
        '<div class="form-group">' +
          '<label>角色名稱</label>' +
          '<input type="text" id="input-char-name" maxlength="12" placeholder="請輸入名稱" class="input-field" />' +
        '</div>' +
        '<div class="form-group">' +
          '<label>職業</label>' +
          '<select id="select-char-class" class="input-field">' +
            '<option value="knight">騎士 — 均衡型</option>' +
            '<option value="warrior">戰士 — 力量型</option>' +
            '<option value="mage">法師 — 智力型</option>' +
            '<option value="thief">盜賊 — 敏捷型</option>' +
          '</select>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button class="btn btn-secondary" id="btn-create-cancel">取消</button>' +
          '<button class="btn btn-primary" id="btn-create-confirm">確認建立</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);

    overlay.querySelector('#btn-create-cancel').addEventListener('click', function() { overlay.remove(); });
    overlay.querySelector('#btn-create-confirm').addEventListener('click', function() {
      var name = overlay.querySelector('#input-char-name').value.trim();
      var cls = overlay.querySelector('#select-char-class').value;
      if (!name) {
        self.showMessage('請輸入角色名稱');
        return;
      }
      var newState = GameManager.createNewState(slot, name, cls);
      SaveManager.save(slot, newState);
      overlay.remove();
      Game.startGame(slot, newState);
    });
  },

  /* ============================================================
     MAIN GAME
     ============================================================ */
  showMainGame() {
    var login = document.getElementById('login-screen');
    var gameUI = document.getElementById('game-screen');
    if (login) login.classList.add('hidden');
    if (gameUI) { gameUI.classList.remove('hidden'); gameUI.classList.add('visible'); }

    this._renderBottomTabs();
    this.renderCharacterBar();
    this.switchTab(game.activeTab || 'combat');
  },

  _renderBottomTabs() {
    var tabBar = document.getElementById('tab-bar');
    if (!tabBar) return;
    var tabs = [
      { id: 'combat', label: '⚔ 戰鬥' },
      { id: 'equip', label: '🛡 裝備' },
      { id: 'enhance', label: '🔨 強化' },
      { id: 'skill', label: '📖 技能' },
      { id: 'menu', label: '☰ 選單' }
    ];
    tabBar.innerHTML = '';
    var self = this;
    tabs.forEach(function(t) {
      var btn = document.createElement('button');
      btn.className = 'tab-btn' + (game.activeTab === t.id ? ' active' : '');
      btn.dataset.tab = t.id;
      btn.textContent = t.label;
      btn.addEventListener('click', function() { self.switchTab(t.id); });
      tabBar.appendChild(btn);
    });
  },

  switchTab(tabName) {
    game.activeTab = tabName;
    document.querySelectorAll('.tab-btn').forEach(function(b) {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });
    var content = document.getElementById('game-content');
    if (!content) return;
    content.innerHTML = '';
    content.className = 'game-content tab-' + tabName;

    switch (tabName) {
      case 'combat': this.renderCombatTab(); break;
      case 'equip': this.renderEquipTab(); break;
      case 'enhance': this.renderEnhanceTab(); break;
      case 'skill': this.renderSkillTab(); break;
      case 'menu': this.renderMenuTab(); break;
    }
  },

  /* ============================================================
     CHARACTER BAR (top)
     ============================================================ */
  renderCharacterBar() {
    var bar = document.getElementById('char-bar');
    if (!bar || !game.state) return;
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    var mapInfo = GAME_DATA?.maps?.[c.map];
    var mapName = mapInfo ? mapInfo.name : c.map;
    var title = this._getTitle(game.state.achievements, c);

    bar.innerHTML =
      '<div class="char-bar-row">' +
        '<div class="char-bar-info">' +
          '<span class="char-name">' + this._esc(c.name) + '</span>' +
          '<span class="char-title">' + (title ? '(' + this._esc(title) + ')' : '') + '</span>' +
          '<span class="char-level">Lv.' + c.lv + '</span>' +
        '</div>' +
        '<div class="char-bar-map">' + mapName + ' 第' + c.stage + '關</div>' +
      '</div>' +
      '<div class="char-bar-bars">' +
        '<div class="bar-row">' +
          '<span class="bar-label">HP</span>' +
          '<div class="bar-track hp-track">' +
            '<div class="bar-fill hp-fill" style="width:' + this._pct(c.hp, c.maxHp) + '%"></div>' +
          '</div>' +
          '<span class="bar-numbers">' + this._num(c.hp) + '/' + this._num(c.maxHp) + '</span>' +
        '</div>' +
        '<div class="bar-row">' +
          '<span class="bar-label">MP</span>' +
          '<div class="bar-track mp-track">' +
            '<div class="bar-fill mp-fill" style="width:' + this._pct(c.mp, c.maxMp) + '%"></div>' +
          '</div>' +
          '<span class="bar-numbers">' + this._num(c.mp) + '/' + this._num(c.maxMp) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="char-bar-gold">' + this._num(c.gold) + ' G</div>';
  },

  /* ============================================================
     COMBAT TAB
     ============================================================ */
  renderCombatTab() {
    var el = document.getElementById('game-content');
    if (!el || !game.state) return;
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    var cs = game.combatState || {};

    var autoPotionOn = game.state.settings && game.state.settings.autoPotionHp > 0;
    var autoPct = (game.state.settings && game.state.settings.autoPotionHp) || 70;
    var summary = cs.lastSummary || null;
    var skillCards = this._getQuickSkillCards(c);
    var mapInfo = (GAME_DATA && GAME_DATA.maps) ? GAME_DATA.maps[c.map] || {} : {};
    var self = this;
    var html = '';

    /* HP / MP bars */
    html += '<div class="combat-status">';
    html += '<div class="combat-bars">';
    html += '<div class="bar-row large">';
    html += '<span class="bar-label">HP</span>';
    html += '<div class="bar-track hp-track">';
    html += '<div class="bar-fill hp-fill" style="width:' + this._pct(c.hp, c.maxHp) + '%"></div>';
    html += '</div>';
    html += '<span class="bar-numbers">' + this._num(c.hp) + '/' + this._num(c.maxHp) + '</span>';
    html += '</div>';
    html += '<div class="bar-row large">';
    html += '<span class="bar-label">MP</span>';
    html += '<div class="bar-track mp-track">';
    html += '<div class="bar-fill mp-fill" style="width:' + this._pct(c.mp, c.maxMp) + '%"></div>';
    html += '</div>';
    html += '<span class="bar-numbers">' + this._num(c.mp) + '/' + this._num(c.maxMp) + '</span>';
    html += '</div>';
    html += '</div>';
    html += '<button class="btn btn-potion" id="btn-potion">';
    html += 'HP藥水 (' + (c.potions ? c.potions.hp_small || 0 : 0) + ')';
    html += '</button>';
    html += '<div class="auto-potion-indicator ' + (autoPotionOn ? 'on' : 'off') + '">';
    html += '自動喝藥: ' + (autoPotionOn ? autoPct + '%' : '關閉');
    html += '</div>';
    html += '</div>';

    /* battle summary */
    if (summary) {
      html += '<div class="combat-summary">';
      html += '<div class="summary-text">' + this._esc(summary.text) + '</div>';
      html += '</div>';
    } else {
      html += '<div class="combat-summary">';
      html += '<div class="summary-text idle-text">戰鬥進行中...</div>';
      html += '</div>';
    }

    /* expandable battle log */
    html += '<details class="combat-log-section">';
    html += '<summary>戰鬥紀錄</summary>';
    html += '<div class="combat-log" id="combat-log">';
    var logEntries = cs.log || [];
    var startIdx = Math.max(0, logEntries.length - 30);
    for (var li = startIdx; li < logEntries.length; li++) {
      var entry = logEntries[li];
      html += '<div class="log-entry ' + (entry.type || '') + '">' + this._esc(entry.text) + '</div>';
    }
    html += '</div></details>';

    /* skill quick cards */
    html += '<div class="skill-quick-area">';
    if (skillCards.length > 0) {
      html += '<div class="skill-quick-cards">';
      skillCards.forEach(function(sk) {
        html += '<div class="skill-card" data-skill="' + sk.id + '">';
        html += '<div class="skill-card-name">' + self._esc(sk.name) + '</div>';
        html += '<div class="skill-card-tier">T' + sk.tier + '</div>';
        html += '<div class="skill-card-mp">MP ' + sk.mpCost + '</div>';
        html += '</div>';
      });
      html += '</div>';
    }
    html += '<button class="btn btn-small btn-more-skills" id="btn-more-skills">更多技能</button>';
    html += '</div>';

    /* map / stage selector */
    html += '<div class="combat-map-info">';
    html += '<div class="map-display">' + this._esc(mapInfo.name || c.map) + ' 第' + c.stage + '關</div>';
    html += '<div class="difficulty-display">難度: ' + ['普通','困難','噩夢'][c.difficulty || 0] + '</div>';
    html += '<button class="btn btn-small" id="btn-change-map">切換地圖</button>';
    html += '</div>';

    /* character mini stats */
    var totalStats = this._calcDisplayStats(c);
    html += '<details class="stats-section">';
    html += '<summary>角色數值</summary>';
    html += '<div class="stats-grid">';
    html += '<div>力量: ' + totalStats.str + '</div>';
    html += '<div>敏捷: ' + totalStats.dex + '</div>';
    html += '<div>智力: ' + totalStats.int + '</div>';
    html += '<div>幸運: ' + totalStats.luk + '</div>';
    html += '<div>攻擊: ' + totalStats.atk + '</div>';
    html += '<div>防禦: ' + totalStats.def + '</div>';
    html += '<div>暴擊: ' + totalStats.critPct + '%</div>';
    html += '</div></details>';

    el.innerHTML = html;
    this._bindCombatEvents(el);
  },

  _getQuickSkillCards(c) {
    if (!c.skills || c.skills.length === 0) return [];
    var allSkills = (GAME_DATA && GAME_DATA.skills) ? GAME_DATA.skills : {};
    var equippedWeaponType = null;
    if (c.equipped && c.equipped.weapon) {
      var wItem = (GAME_DATA && GAME_DATA.items) ? GAME_DATA.items[c.equipped.weapon] : null;
      equippedWeaponType = wItem ? wItem.weaponType : null;
    }
    var learned = [];
    for (var i = 0; i < c.skills.length; i++) {
      var sk = allSkills[c.skills[i]];
      if (sk && (!sk.weaponType || sk.weaponType === equippedWeaponType)) {
        learned.push(sk);
      }
    }
    learned.sort(function(a, b) { return (b.tier || 0) - (a.tier || 0); });
    return learned.slice(0, 2).map(function(s) {
      return { id: s.id, name: s.name, tier: s.tier || 1, mpCost: s.mpCost || 0 };
    });
  },

  _bindCombatEvents(el) {
    var self = this;
    var potionBtn = el.querySelector('#btn-potion');
    if (potionBtn) {
      potionBtn.addEventListener('click', function() {
        Game.usePotion();
        self.renderCombatTab();
        self.renderCharacterBar();
      });
    }
    var moreBtn = el.querySelector('#btn-more-skills');
    if (moreBtn) {
      moreBtn.addEventListener('click', function() { self.switchTab('skill'); });
    }
    var mapBtn = el.querySelector('#btn-change-map');
    if (mapBtn) {
      mapBtn.addEventListener('click', function() { self._showMapSelector(); });
    }
  },

  _showMapSelector() {
    var maps = (GAME_DATA && GAME_DATA.maps) ? GAME_DATA.maps : {};
    var mapKeys = Object.keys(maps);
    if (mapKeys.length === 0) return;
    var self = this;

    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'modal-map-select';
    var inner = '<div class="modal-box"><h2>選擇地圖</h2><div class="map-list">';
    for (var i = 0; i < mapKeys.length; i++) {
      var key = mapKeys[i];
      var m = maps[key];
      var unlocked = self._isMapUnlocked(key);
      inner += '<div class="map-option ' + (unlocked ? '' : 'locked') + '" data-map="' + key + '">';
      inner += '<div class="map-option-name">' + self._esc(m.name) + '</div>';
      inner += '<div class="map-option-desc">' + self._esc(m.desc || '') + '</div>';
      if (!unlocked) inner += '<div class="lock-badge">未解鎖</div>';
      inner += '</div>';
    }
    inner += '</div><div class="modal-actions"><button class="btn btn-secondary" id="btn-map-cancel">取消</button></div></div>';
    overlay.innerHTML = inner;
    document.body.appendChild(overlay);

    overlay.querySelectorAll('.map-option:not(.locked)').forEach(function(opt) {
      opt.addEventListener('click', function() {
        var mapKey = opt.dataset.map;
        var c = game.state.chars[game.activeCharIndex];
        if (c) {
          c.map = mapKey;
          c.stage = 1;
          Game.enterMap(mapKey);
          SaveManager.save(game.currentSlot, game.state);
          self.renderCharacterBar();
          self.renderCombatTab();
        }
        overlay.remove();
      });
    });
    var cancelBtn = overlay.querySelector('#btn-map-cancel');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', function() { overlay.remove(); });
    }
  },

  _isMapUnlocked(mapKey) {
    if (!game.state) return false;
    var unlockedMaps = game.state.unlockedMaps || ['sugar_forest'];
    return unlockedMaps.indexOf(mapKey) >= 0;
  },

  /* ============================================================
     EQUIP TAB
     ============================================================ */
  renderEquipTab() {
    var el = document.getElementById('game-content');
    if (!el || !game.state) return;
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    var self = this;
    var html = '';

    /* character equipment slots */
    var slots = ['weapon', 'head', 'body', 'legs', 'shoes', 'shield', 'accessory'];
    var slotNames = ['武器', '頭盔', '上衣', '下褲', '鞋子', '盾牌', '飾品'];

    html += '<div class="equip-current">';
    html += '<h3>目前裝備</h3>';
    html += '<div class="equip-slots-grid">';
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      var itemId = c.equipped ? c.equipped[slot] : null;
      var item = (itemId && GAME_DATA && GAME_DATA.items) ? GAME_DATA.items[itemId] : null;
      html += '<div class="equip-slot ' + (item ? 'equipped' : 'empty') + '" data-slot="' + slot + '">';
      html += '<div class="equip-slot-label">' + slotNames[i] + '</div>';
      html += '<div class="equip-slot-icon">' + (item ? (item.icon || '⚔') : '—') + '</div>';
      html += '<div class="equip-slot-name">' + (item ? self._esc(item.name) : '空') + '</div>';
      html += '</div>';
    }
    html += '</div></div>';

    /* warehouse */
    var warehouse = game.state.warehouse || [];
    var maxCap = game.state.warehouseCapacity || 100;

    html += '<div class="warehouse-section">';
    html += '<div class="warehouse-header">';
    html += '<h3>倉庫 <span class="warehouse-count">(' + warehouse.length + '/' + maxCap + ')</span></h3>';
    html += '</div>';
    html += '<div class="warehouse-filters">';
    var filters = [
      { id: 'all', label: '全部' }, { id: 'weapon', label: '武器' },
      { id: 'head', label: '頭盔' }, { id: 'body', label: '上衣' },
      { id: 'legs', label: '下褲' }, { id: 'shoes', label: '鞋子' },
      { id: 'shield', label: '盾牌' }, { id: 'accessory', label: '飾品' }
    ];
    for (var fi = 0; fi < filters.length; fi++) {
      var f = filters[fi];
      html += '<button class="filter-btn ' + (this._warehouseFilter === f.id ? 'active' : '') + '" data-filter="' + f.id + '">' + f.label + '</button>';
    }
    html += '</div>';

    html += '<div class="warehouse-sort">';
    html += '<label>排序:</label>';
    html += '<select id="warehouse-sort-select" class="input-field input-small">';
    html += '<option value="tier"' + (this._warehouseSort === 'tier' ? ' selected' : '') + '>階級</option>';
    html += '<option value="slot"' + (this._warehouseSort === 'slot' ? ' selected' : '') + '>部位</option>';
    html += '<option value="enhance"' + (this._warehouseSort === 'enhance' ? ' selected' : '') + '>強化等級</option>';
    html += '</select></div>';

    html += '<div class="warehouse-grid">' + this._renderWarehouseGrid(warehouse) + '</div>';
    html += '<div class="warehouse-actions">';
    html += '<button class="btn btn-secondary" id="btn-decompose-selected" disabled>分解選取</button>';
    html += '</div></div>';

    html += '<div class="item-detail-panel" id="item-detail-panel"></div>';

    el.innerHTML = html;
    this._bindEquipEvents(el);
  },

  _renderWarehouseGrid(warehouse) {
    var self = this;
    var filtered = warehouse.filter(function(item) {
      if (self._warehouseFilter === 'all') return true;
      return item.slot === self._warehouseFilter;
    });
    var sorted = this._sortItems(filtered, this._warehouseSort);

    if (sorted.length === 0) {
      return '<div class="warehouse-empty">倉庫空空的...</div>';
    }

    return sorted.map(function(item) {
      var realIdx = warehouse.indexOf(item);
      var tierLabel = self._tierLabel(item.tier);
      var enhanceStr = item.enhance > 0 ? ' +' + item.enhance : '';
      return '<div class="warehouse-item' + (item.selected ? ' selected' : '') + '" data-idx="' + realIdx + '">' +
        '<div class="warehouse-item-icon">' + (item.icon || '📦') + '</div>' +
        '<div class="warehouse-item-info">' +
          '<div class="warehouse-item-name">' + tierLabel + ' ' + self._esc(item.name) + enhanceStr + '</div>' +
        '</div></div>';
    }).join('');
  },

  _sortItems(items, sortBy) {
    var arr = items.slice();
    var tierOrder = { 't_sugar': 1, 't_crystal': 2, 't_flame': 3, 't_void': 4, 't_zenith': 5 };
    if (sortBy === 'tier') {
      arr.sort(function(a, b) { return (tierOrder[b.tier] || 0) - (tierOrder[a.tier] || 0); });
    } else if (sortBy === 'slot') {
      arr.sort(function(a, b) { return (a.slot || '').localeCompare(b.slot || ''); });
    } else if (sortBy === 'enhance') {
      arr.sort(function(a, b) { return (b.enhance || 0) - (a.enhance || 0); });
    }
    return arr;
  },

  _bindEquipEvents(el) {
    var self = this;

    el.querySelectorAll('.filter-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        self._warehouseFilter = btn.dataset.filter;
        self.renderEquipTab();
      });
    });

    var sortSelect = el.querySelector('#warehouse-sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', function(e) {
        self._warehouseSort = e.target.value;
        self.renderEquipTab();
      });
    }

    el.querySelectorAll('.warehouse-item').forEach(function(item) {
      item.addEventListener('click', function() {
        var idx = parseInt(item.dataset.idx);
        var whItem = game.state.warehouse[idx];
        if (whItem) self.showItemDetail(whItem, idx);
      });
      item.addEventListener('dblclick', function() {
        var idx = parseInt(item.dataset.idx);
        self._quickEquipFromWarehouse(idx);
      });
    });

    el.querySelectorAll('.equip-slot').forEach(function(slot) {
      slot.addEventListener('click', function() {
        var slotName = slot.dataset.slot;
        var c = game.state.chars[game.activeCharIndex];
        if (c && c.equipped && c.equipped[slotName]) {
          var itemId = c.equipped[slotName];
          var item = (GAME_DATA && GAME_DATA.items) ? GAME_DATA.items[itemId] : null;
          if (item) self.showItemDetail(Object.assign({}, item, { equipped: true, slotName: slotName }), -1);
        }
      });
    });

    var decomposeBtn = el.querySelector('#btn-decompose-selected');
    if (decomposeBtn) {
      decomposeBtn.addEventListener('click', function() { self._decomposeSelected(); });
    }
  },

  _quickEquipFromWarehouse(whIdx) {
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    var item = game.state.warehouse[whIdx];
    if (!item) return;

    var oldItemId = c.equipped ? c.equipped[item.slot] : null;
    if (!c.equipped) c.equipped = {};
    c.equipped[item.slot] = item.id;
    game.state.warehouse.splice(whIdx, 1);

    if (oldItemId) {
      var oldItem = (GAME_DATA && GAME_DATA.items) ? GAME_DATA.items[oldItemId] : null;
      if (oldItem) game.state.warehouse.push(oldItem);
    }

    SaveManager.save(game.currentSlot, game.state);
    this.showMessage('已裝備 ' + item.name);
    this.renderEquipTab();
    this.renderCharacterBar();
  },

  _decomposeSelected() {
    var self = this;
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    var selected = game.state.warehouse.filter(function(item) { return item.selected; });
    if (selected.length === 0) {
      this.showMessage('請先選擇要分解的裝備');
      return;
    }
    this.showConfirm('確定要分解 ' + selected.length + ' 件裝備嗎？', function() {
      selected.forEach(function(item) {
        var idx = game.state.warehouse.indexOf(item);
        if (idx >= 0) game.state.warehouse.splice(idx, 1);
        c.fragments = (c.fragments || 0) + (item.decomposeValue || 1);
      });
      SaveManager.save(game.currentSlot, game.state);
      self.showMessage('分解完成，獲得 ' + selected.length + ' 個碎片');
      self.renderEquipTab();
    });
  },

  /* ============================================================
     ENHANCE TAB
     ============================================================ */
  renderEnhanceTab() {
    var el = document.getElementById('game-content');
    if (!el || !game.state) return;
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    var self = this;
    var html = '';

    var slots = ['weapon', 'head', 'body', 'legs', 'shoes', 'shield', 'accessory'];
    var slotNames = ['武器', '頭盔', '上衣', '下褲', '鞋子', '盾牌', '飾品'];

    html += '<div class="enhance-section">';
    html += '<h3>強化裝備</h3>';
    html += '<div class="enhance-slot-selector">';
    for (var i = 0; i < slots.length; i++) {
      html += '<button class="btn btn-small enhance-slot-btn ' + (this._enhanceSlot === slots[i] ? 'active' : '') + '" data-slot="' + slots[i] + '">' + slotNames[i] + '</button>';
    }
    html += '</div>';

    var selSlot = this._enhanceSlot;
    var itemId = c.equipped ? c.equipped[selSlot] : null;
    var item = (itemId && GAME_DATA && GAME_DATA.items) ? GAME_DATA.items[itemId] : null;

    if (item) {
      var currentEnhance = item.enhance || 0;
      var maxEnhance = item.maxEnhance || 15;
      var enhanceData = this._getEnhanceChances(currentEnhance);

      html += '<div class="enhance-item-display">';
      html += '<div class="enhance-item-name">' + this._tierLabel(item.tier) + ' ' + this._esc(item.name) + ' +' + currentEnhance + '</div>';
      html += '<div class="enhance-item-stats">' + this._getItemStatSummary(item) + '</div>';
      html += '</div>';

      html += '<div class="enhance-preview">';
      html += '<div class="enhance-level">強化等級: ' + currentEnhance + ' → ' + Math.min(currentEnhance + 1, maxEnhance) + '</div>';
      html += '<div class="enhance-chances">';
      html += '<div class="chance-success">成功率: ' + enhanceData.success + '%</div>';
      html += '<div class="chance-fail">失敗率: ' + enhanceData.fail + '%</div>';
      html += '<div class="chance-break">損壞率: ' + enhanceData.breakRate + '%</div>';
      html += '</div></div>';

      html += '<div class="enhance-cost">';
      html += '<div>費用: ' + this._num(enhanceData.cost) + ' G</div>';
      html += '<div>碎片: ' + (c.fragments || 0) + ' 個</div>';
      html += '</div>';

      html += '<div class="enhance-scrolls">';
      html += '<label>卷軸:</label>';
      html += '<select id="enhance-scroll" class="input-field">';
      html += '<option value="none">無卷軸</option>';
      html += '<option value="bless">祝福卷軸 (+15% 成功)</option>';
      html += '<option value="curse">詛咒卷軸 (+30% 成功, 雙倍失敗)</option>';
      html += '<option value="protect">保護卷軸 (不會損壞)</option>';
      html += '</select></div>';

      html += '<div class="enhance-actions">';
      html += '<button class="btn btn-primary btn-enhance" id="btn-enhance"';
      if (c.gold < enhanceData.cost) html += ' disabled title="金幣不足"';
      html += '>強化</button>';
      html += '</div>';
    } else {
      html += '<div class="enhance-empty">此欄位無裝備</div>';
    }
    html += '</div>';

    /* wash affix section */
    html += '<div class="wash-section">';
    html += '<h3>洗練詞綴</h3>';
    html += '<div class="wash-info">';
    html += '<div>碎片數: ' + (c.fragments || 0) + '</div>';
    html += '</div>';
    html += '<div class="wash-options">';
    html += '<select id="wash-type" class="input-field">';
    html += '<option value="normal">普通洗練 (10碎片)</option>';
    html += '<option value="advanced">進階洗練 (30碎片)</option>';
    html += '</select>';
    html += '<button class="btn btn-secondary" id="btn-wash">洗練</button>';
    html += '</div>';
    html += '<div class="wash-locks" id="wash-locks"></div>';
    html += '</div>';

    /* fragment conversion */
    html += '<div class="fragment-section">';
    html += '<h3>碎片轉換</h3>';
    html += '<div class="fragment-info">';
    html += '<div>碎片: ' + (c.fragments || 0) + '</div>';
    html += '<div>可兌換: ' + Math.floor((c.fragments || 0) / 50) + ' 個隨機卷軸</div>';
    html += '</div>';
    html += '<button class="btn btn-secondary" id="btn-fragment-convert"';
    if ((c.fragments || 0) < 50) html += ' disabled';
    html += '>兌換卷軸 (50碎片)</button>';
    html += '</div>';

    el.innerHTML = html;
    this._bindEnhanceEvents(el);
  },

  _getEnhanceChances(currentLevel) {
    var base = 90 - currentLevel * 5;
    var success = Math.max(base, 10);
    var breakChance = currentLevel >= 10 ? 5 + (currentLevel - 10) * 2 : 0;
    var fail = 100 - success - breakChance;
    var cost = 100 + currentLevel * 200;
    return { success: success, fail: fail, breakRate: breakChance, cost: cost };
  },

  _bindEnhanceEvents(el) {
    var self = this;

    el.querySelectorAll('.enhance-slot-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        self._enhanceSlot = btn.dataset.slot;
        self.renderEnhanceTab();
      });
    });

    var enhanceBtn = el.querySelector('#btn-enhance');
    if (enhanceBtn) {
      enhanceBtn.addEventListener('click', function() { self._doEnhance(); });
    }
    var washBtn = el.querySelector('#btn-wash');
    if (washBtn) {
      washBtn.addEventListener('click', function() { self._doWash(); });
    }
    var fragBtn = el.querySelector('#btn-fragment-convert');
    if (fragBtn) {
      fragBtn.addEventListener('click', function() { self._convertFragments(); });
    }
  },

  _doEnhance() {
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    var itemId = c.equipped ? c.equipped[this._enhanceSlot] : null;
    var item = (itemId && GAME_DATA && GAME_DATA.items) ? GAME_DATA.items[itemId] : null;
    if (!item) return;

    var currentLevel = item.enhance || 0;
    var chances = this._getEnhanceChances(currentLevel);
    var scrollEl = document.getElementById('enhance-scroll');
    var scrollType = scrollEl ? scrollEl.value : 'none';

    if (c.gold < chances.cost) {
      this.showMessage('金幣不足！');
      return;
    }

    c.gold -= chances.cost;
    var successBonus = 0;
    var protectBreak = false;
    if (scrollType === 'bless') successBonus = 15;
    if (scrollType === 'curse') successBonus = 30;
    if (scrollType === 'protect') protectBreak = true;

    var roll = Math.random() * 100;
    var effectiveSuccess = chances.success + successBonus;

    if (roll < effectiveSuccess) {
      item.enhance = currentLevel + 1;
      this.showMessage('強化成功！' + item.name + ' +' + item.enhance);
    } else if (roll < effectiveSuccess + chances.fail) {
      this.showMessage('強化失敗，裝備不受影響');
    } else {
      if (protectBreak) {
        item.enhance = Math.max(0, currentLevel - 1);
        this.showMessage('強化失敗，裝備降級（保護卷軸效果）');
      } else {
        c.equipped[this._enhanceSlot] = null;
        this.showMessage(item.name + ' 強化失敗，裝備損壞！');
      }
    }

    SaveManager.save(game.currentSlot, game.state);
    this.renderEnhanceTab();
    this.renderCharacterBar();
  },

  _doWash() {
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    var washEl = document.getElementById('wash-type');
    var washType = washEl ? washEl.value : 'normal';
    var cost = washType === 'normal' ? 10 : 30;

    if ((c.fragments || 0) < cost) {
      this.showMessage('碎片不足！');
      return;
    }
    c.fragments -= cost;

    var itemId = c.equipped ? c.equipped[this._enhanceSlot] : null;
    var item = (itemId && GAME_DATA && GAME_DATA.items) ? GAME_DATA.items[itemId] : null;
    if (!item) {
      this.showMessage('此欄位無裝備');
      return;
    }

    var affixes = (GAME_DATA && GAME_DATA.affixes) ? GAME_DATA.affixes : {};
    var affixKeys = Object.keys(affixes);
    if (affixKeys.length === 0) {
      this.showMessage('無法洗練');
      return;
    }

    var numAffixes = washType === 'normal' ? 1 : 2;
    if (!item.affixes) item.affixes = [];
    for (var i = 0; i < numAffixes; i++) {
      var key = affixKeys[Math.floor(Math.random() * affixKeys.length)];
      var affix = affixes[key];
      if (affix) {
        var val = Math.floor(Math.random() * (affix.max - affix.min + 1)) + affix.min;
        if (i < item.affixes.length) {
          item.affixes[i] = { id: key, name: affix.name, value: val };
        } else {
          item.affixes.push({ id: key, name: affix.name, value: val });
        }
      }
    }

    SaveManager.save(game.currentSlot, game.state);
    this.showMessage('洗練完成！');
    this.renderEnhanceTab();
  },

  _convertFragments() {
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    if ((c.fragments || 0) < 50) {
      this.showMessage('碎片不足 50 個');
      return;
    }
    c.fragments -= 50;
    var scrollTypes = ['bless', 'curse', 'protect'];
    var scroll = scrollTypes[Math.floor(Math.random() * scrollTypes.length)];
    var scrollNames = { bless: '祝福卷軸', curse: '詛咒卷軸', protect: '保護卷軸' };
    if (!c.scrolls) c.scrolls = {};
    c.scrolls[scroll] = (c.scrolls[scroll] || 0) + 1;
    SaveManager.save(game.currentSlot, game.state);
    this.showMessage('獲得 ' + scrollNames[scroll] + '！');
    this.renderEnhanceTab();
  },

  /* ============================================================
     SKILL TAB
     ============================================================ */
  renderSkillTab() {
    var el = document.getElementById('game-content');
    if (!el || !game.state) return;
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    var self = this;

    var equippedWeaponType = null;
    if (c.equipped && c.equipped.weapon) {
      var wItem = (GAME_DATA && GAME_DATA.items) ? GAME_DATA.items[c.equipped.weapon] : null;
      equippedWeaponType = wItem ? wItem.weaponType : null;
    }
    var allSkills = (GAME_DATA && GAME_DATA.skills) ? GAME_DATA.skills : {};
    var skillKeys = Object.keys(allSkills);
    var html = '';

    /* weapon type info */
    html += '<div class="skill-header">';
    html += '<div>目前武器類型: ' + (equippedWeaponType ? this._weaponTypeName(equippedWeaponType) : '無') + '</div>';
    html += '</div>';

    /* group skills by tier */
    var tiers = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    for (var i = 0; i < skillKeys.length; i++) {
      var sk = allSkills[skillKeys[i]];
      if (sk && tiers[sk.tier]) {
        tiers[sk.tier].push(sk);
      }
    }

    html += '<div class="skill-list">';
    for (var tier = 1; tier <= 5; tier++) {
      var tierSkills = tiers[tier];
      if (tierSkills.length === 0) continue;
      html += '<div class="skill-tier-group">';
      html += '<h4 class="skill-tier-title">T' + tier + ' 技能</h4>';
      for (var si = 0; si < tierSkills.length; si++) {
        var skill = tierSkills[si];
        var learned = c.skills && c.skills.indexOf(skill.id) >= 0;
        var available = !skill.weaponType || skill.weaponType === equippedWeaponType;
        var meetsLevel = c.lv >= (skill.reqLevel || 1);
        var locked = !learned && (!available || !meetsLevel);
        var mpCost = skill.mpCost || 0;

        html += '<div class="skill-entry ' + (learned ? 'learned' : '') + ' ' + (locked ? 'locked' : '') + '">';
        html += '<div class="skill-entry-info">';
        html += '<div class="skill-entry-name">' + this._esc(skill.name) + '</div>';
        html += '<div class="skill-entry-detail">';
        html += '<span>MP: ' + mpCost + '</span> ';
        html += '<span>' + (skill.damageType === 'magic' ? '魔傷' : '物傷') + '</span> ';
        html += '<span>' + (skill.formula || '') + '</span>';
        html += '</div>';
        if (!meetsLevel) {
          html += '<div class="skill-req">需要等級 Lv.' + (skill.reqLevel || '?') + '</div>';
        }
        if (!available && meetsLevel) {
          html += '<div class="skill-req">需要 ' + this._weaponTypeName(skill.weaponType) + '</div>';
        }
        html += '</div>';
        html += '<div class="skill-entry-actions">';
        if (learned) {
          html += '<button class="btn btn-small btn-skill-forget" data-skill="' + skill.id + '">忘記</button>';
        } else if (available && meetsLevel) {
          html += '<button class="btn btn-small btn-skill-learn" data-skill="' + skill.id + '">學習</button>';
        }
        html += '</div></div>';
      }
      html += '</div>';
    }
    html += '</div>';

    /* skill order editor */
    if (c.skills && c.skills.length > 0) {
      var order = c.skillOrder || c.skills;
      html += '<div class="skill-order-section">';
      html += '<h4>技能釋放順序</h4>';
      html += '<div class="skill-order-list" id="skill-order-list">';
      for (var oi = 0; oi < order.length; oi++) {
        var orderSkill = allSkills[order[oi]];
        if (!orderSkill) continue;
        html += '<div class="skill-order-item" data-skill="' + order[oi] + '">';
        html += '<span class="skill-order-rank">' + (oi + 1) + '</span>';
        html += '<span class="skill-order-name">' + this._esc(orderSkill.name) + '</span>';
        html += '<div class="skill-order-buttons">';
        html += '<button class="btn btn-tiny btn-move-up" data-idx="' + oi + '"' + (oi === 0 ? ' disabled' : '') + '>▲</button>';
        html += '<button class="btn btn-tiny btn-move-down" data-idx="' + oi + '"' + (oi === order.length - 1 ? ' disabled' : '') + '>▼</button>';
        html += '</div></div>';
      }
      html += '</div></div>';
    }

    el.innerHTML = html;
    this._bindSkillEvents(el);
  },

  _bindSkillEvents(el) {
    var self = this;

    el.querySelectorAll('.btn-skill-learn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var skId = btn.dataset.skill;
        var c = game.state.chars[game.activeCharIndex];
        if (c && c.skills.indexOf(skId) < 0) {
          c.skills.push(skId);
          if (!c.skillOrder) c.skillOrder = c.skills.slice();
          else c.skillOrder.push(skId);
          SaveManager.save(game.currentSlot, game.state);
          var sk = (GAME_DATA && GAME_DATA.skills) ? GAME_DATA.skills[skId] : null;
          self.showMessage('學會了 ' + (sk ? sk.name : skId) + '！');
          self.renderSkillTab();
        }
      });
    });

    el.querySelectorAll('.btn-skill-forget').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var skId = btn.dataset.skill;
        var c = game.state.chars[game.activeCharIndex];
        if (!c) return;
        var sk = (GAME_DATA && GAME_DATA.skills) ? GAME_DATA.skills[skId] : null;
        self.showConfirm('確定要忘記 ' + (sk ? sk.name : skId) + ' 嗎？', function() {
          c.skills = c.skills.filter(function(id) { return id !== skId; });
          c.skillOrder = (c.skillOrder || []).filter(function(id) { return id !== skId; });
          SaveManager.save(game.currentSlot, game.state);
          self.showMessage('已忘記 ' + (sk ? sk.name : skId));
          self.renderSkillTab();
        });
      });
    });

    el.querySelectorAll('.btn-move-up').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var idx = parseInt(btn.dataset.idx);
        self._swapSkillOrder(idx, idx - 1);
      });
    });
    el.querySelectorAll('.btn-move-down').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var idx = parseInt(btn.dataset.idx);
        self._swapSkillOrder(idx, idx + 1);
      });
    });
  },

  _swapSkillOrder(a, b) {
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    var order = c.skillOrder || c.skills.slice();
    if (a < 0 || b < 0 || a >= order.length || b >= order.length) return;
    var temp = order[a];
    order[a] = order[b];
    order[b] = temp;
    c.skillOrder = order;
    SaveManager.save(game.currentSlot, game.state);
    this.renderSkillTab();
  },

  /* ============================================================
     MENU TAB
     ============================================================ */
  renderMenuTab() {
    var el = document.getElementById('game-content');
    if (!el || !game.state) return;
    var c = game.state.chars[game.activeCharIndex];
    var settings = game.state.settings || {};
    var self = this;
    var html = '';

    /* character switch */
    html += '<div class="menu-section">';
    html += '<h3>角色切換</h3>';
    html += '<div class="char-switch-list">';
    for (var ci = 0; ci < game.state.chars.length; ci++) {
      var ch = game.state.chars[ci];
      if (!ch) {
        html += '<div class="char-switch-slot empty">欄位 ' + (ci + 1) + ': 空</div>';
      } else {
        html += '<div class="char-switch-slot ' + (ci === game.activeCharIndex ? 'active' : '') + '" data-idx="' + ci + '">';
        html += '<div>' + self._esc(ch.name) + ' Lv.' + ch.lv + '</div>';
        html += '<div class="char-switch-map">' + ch.map + ' 第' + ch.stage + '關</div>';
        if (ci !== game.activeCharIndex) {
          html += '<button class="btn btn-small btn-char-switch" data-idx="' + ci + '">切換</button>';
        } else {
          html += '<span class="active-badge">目前</span>';
        }
        html += '</div>';
      }
    }
    html += '</div></div>';

    /* settings */
    html += '<div class="menu-section">';
    html += '<h3>設定</h3>';
    html += '<div class="settings-list">';
    html += '<div class="setting-row">';
    html += '<label>自動喝藥血量</label>';
    html += '<input type="range" id="setting-auto-potion" min="0" max="100" value="' + (settings.autoPotionHp || 70) + '" class="input-range" />';
    html += '<span class="setting-value">' + (settings.autoPotionHp || 70) + '%</span>';
    html += '</div>';
    html += '<div class="setting-row">';
    html += '<label>自動使用技能</label>';
    html += '<label class="toggle-switch">';
    html += '<input type="checkbox" id="setting-auto-skill"' + (settings.autoSkill ? ' checked' : '') + ' />';
    html += '<span class="toggle-slider"></span>';
    html += '</label></div>';
    html += '<div class="setting-row">';
    html += '<label>顯示戰鬥紀錄</label>';
    html += '<label class="toggle-switch">';
    html += '<input type="checkbox" id="setting-battle-log"' + (settings.showBattleLog ? ' checked' : '') + ' />';
    html += '<span class="toggle-slider"></span>';
    html += '</label></div>';
    html += '<div class="setting-row">';
    html += '<label>自動分解</label>';
    html += '<label class="toggle-switch">';
    html += '<input type="checkbox" id="setting-auto-decompose"' + (settings.autoDecompose ? ' checked' : '') + ' />';
    html += '<span class="toggle-slider"></span>';
    html += '</label></div>';
    html += '</div></div>';

    /* save / load */
    html += '<div class="menu-section">';
    html += '<h3>存檔管理</h3>';
    html += '<div class="menu-buttons">';
    html += '<button class="btn btn-primary" id="btn-save">儲存遊戲</button>';
    html += '<button class="btn btn-secondary" id="btn-export">匯出存檔</button>';
    html += '<button class="btn btn-secondary" id="btn-import">匯入存檔</button>';
    html += '<button class="btn btn-danger" id="btn-return-login">返回選單</button>';
    html += '</div></div>';

    /* achievements */
    var achievements = game.state.achievements || { unlocked: [] };
    var allAchievements = (GAME_DATA && GAME_DATA.achievements) ? GAME_DATA.achievements : {};
    var achKeys = Object.keys(allAchievements);
    html += '<div class="menu-section">';
    html += '<h3>成就 (' + achievements.unlocked.length + '/' + achKeys.length + ')</h3>';
    html += '<div class="achievement-list">';
    for (var ai = 0; ai < achKeys.length; ai++) {
      var achId = achKeys[ai];
      var ach = allAchievements[achId];
      var unlocked = achievements.unlocked.indexOf(achId) >= 0;
      var progress = this._getAchievementProgress(achId, c);
      html += '<div class="achievement-item ' + (unlocked ? 'unlocked' : 'locked') + '">';
      html += '<div class="achievement-info">';
      html += '<div class="achievement-name">' + self._esc(ach.name) + '</div>';
      html += '<div class="achievement-desc">' + self._esc(ach.desc || '') + '</div>';
      if (progress < 100) {
        html += '<div class="achievement-progress">';
        html += '<div class="achievement-progress-bar" style="width:' + progress + '%"></div>';
        html += '<span>' + progress + '%</span>';
        html += '</div>';
      }
      html += '</div></div>';
    }
    html += '</div></div>';

    /* titles */
    var titles = achievements.titles || [];
    if (titles.length > 0) {
      html += '<div class="menu-section">';
      html += '<h3>稱號</h3>';
      html += '<div class="title-list">';
      for (var ti = 0; ti < titles.length; ti++) {
        html += '<div class="title-item">' + this._esc(titles[ti]) + '</div>';
      }
      html += '</div></div>';
    }

    /* daily tasks */
    var daily = game.state.dailyTasks || {};
    var today = this._getTodayStr();
    if (daily.date === today && daily.tasks && daily.tasks.length > 0) {
      html += '<div class="menu-section">';
      html += '<h3>每日任務</h3>';
      html += '<div class="daily-task-list">';
      for (var di = 0; di < daily.tasks.length; di++) {
        var task = daily.tasks[di];
        html += '<div class="daily-task ' + (task.done ? 'done' : '') + '">';
        html += '<span class="task-check">' + (task.done ? '✓' : '○') + '</span>';
        html += '<span class="task-desc">' + self._esc(task.desc || '') + '</span>';
        html += '<span class="task-progress">' + (task.current || 0) + '/' + (task.target || 1) + '</span>';
        html += '</div>';
      }
      html += '</div></div>';
    }

    /* game info */
    html += '<div class="menu-section">';
    html += '<h3>遊戲資訊</h3>';
    html += '<div class="game-info">';
    html += '<div>版本: ' + (CONFIG ? CONFIG.version || '1.0.0' : '1.0.0') + '</div>';
    html += '<div>遊玩時間: ' + this._formatTime(c.stats ? c.stats.playTime || 0 : 0) + '</div>';
    html += '<div>擊殺數: ' + this._num(c.stats ? c.stats.kills || 0 : 0) + '</div>';
    html += '</div></div>';

    el.innerHTML = html;
    this._bindMenuEvents(el);
  },

  _bindMenuEvents(el) {
    var self = this;

    /* character switch */
    el.querySelectorAll('.btn-char-switch').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var idx = parseInt(btn.dataset.idx);
        self._switchCharacter(idx);
      });
    });

    /* settings */
    var potionRange = el.querySelector('#setting-auto-potion');
    if (potionRange) {
      potionRange.addEventListener('input', function(e) {
        var valSpan = el.querySelector('.setting-value');
        if (valSpan) valSpan.textContent = e.target.value + '%';
        if (game.state.settings) game.state.settings.autoPotionHp = parseInt(e.target.value);
      });
      potionRange.addEventListener('change', function() {
        SaveManager.save(game.currentSlot, game.state);
      });
    }

    var autoSkillCb = el.querySelector('#setting-auto-skill');
    if (autoSkillCb) {
      autoSkillCb.addEventListener('change', function() {
        if (game.state.settings) game.state.settings.autoSkill = autoSkillCb.checked;
        SaveManager.save(game.currentSlot, game.state);
      });
    }

    var battleLogCb = el.querySelector('#setting-battle-log');
    if (battleLogCb) {
      battleLogCb.addEventListener('change', function() {
        if (game.state.settings) game.state.settings.showBattleLog = battleLogCb.checked;
        SaveManager.save(game.currentSlot, game.state);
      });
    }

    var autoDecomposeCb = el.querySelector('#setting-auto-decompose');
    if (autoDecomposeCb) {
      autoDecomposeCb.addEventListener('change', function() {
        if (game.state.settings) game.state.settings.autoDecompose = autoDecomposeCb.checked;
        SaveManager.save(game.currentSlot, game.state);
      });
    }

    /* save */
    var saveBtn = el.querySelector('#btn-save');
    if (saveBtn) {
      saveBtn.addEventListener('click', function() {
        SaveManager.save(game.currentSlot, game.state);
        self.showMessage('遊戲已儲存');
      });
    }

    /* export */
    var exportBtn = el.querySelector('#btn-export');
    if (exportBtn) {
      exportBtn.addEventListener('click', function() { self._exportSave(); });
    }

    /* import */
    var importBtn = el.querySelector('#btn-import');
    if (importBtn) {
      importBtn.addEventListener('click', function() { self._importSave(); });
    }

    /* return to login */
    var returnBtn = el.querySelector('#btn-return-login');
    if (returnBtn) {
      returnBtn.addEventListener('click', function() {
        self.showConfirm('確定要返回選單嗎？（遊戲會自動儲存）', function() {
          SaveManager.save(game.currentSlot, game.state);
          game.state = null;
          self.showLoginScreen();
        });
      });
    }
  },

  _switchCharacter(idx) {
    var self = this;
    this.showConfirm('確定要切換角色嗎？（目前遊戲會自動儲存）', function() {
      SaveManager.save(game.currentSlot, game.state);
      game.currentSlot = idx;
      game.activeCharIndex = idx;
      game.state = SaveManager.load(idx);
      game.combatState = null;
      if (game.state) {
        self.renderCharacterBar();
        self.switchTab(game.activeTab || 'combat');
      }
    });
  },

  _exportSave() {
    var data = JSON.stringify(game.state, null, 2);
    var blob = new Blob([data], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'idle_rpg_save_slot' + game.currentSlot + '.json';
    a.click();
    URL.revokeObjectURL(url);
    this.showMessage('存檔已匯出');
  },

  _importSave() {
    var self = this;
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.addEventListener('change', function(e) {
      var file = e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function(ev) {
        try {
          var imported = JSON.parse(ev.target.result);
          if (!imported || !imported.chars) {
            self.showMessage('無效的存檔檔案');
            return;
          }
          self.showConfirm('確定要匯入存檔嗎？目前的存檔會被覆蓋！', function() {
            game.state = imported;
            SaveManager.save(game.currentSlot, imported);
            self.showMessage('存檔已匯入');
            self.renderCharacterBar();
            self.switchTab(game.activeTab || 'combat');
          });
        } catch (err) {
          self.showMessage('存檔檔案格式錯誤');
        }
      };
      reader.readAsText(file);
    });
    input.click();
  },

  /* ============================================================
     ITEM DETAIL MODAL
     ============================================================ */
  showItemDetail(item, whIdx) {
    var self = this;
    if (!item) return;

    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'modal-item-detail';

    var tierLabel = this._tierLabel(item.tier);
    var enhanceStr = item.enhance ? ' +' + item.enhance : '';
    var slotName = item.slot ? this._slotName(item.slot) : '';
    var equipBtn = '';
    var unequipBtn = '';
    var decomposeBtn = '';

    if (whIdx >= 0) {
      equipBtn = '<button class="btn btn-primary" id="btn-item-equip">裝備</button>';
      decomposeBtn = '<button class="btn btn-secondary" id="btn-item-decompose">分解</button>';
    } else if (item.equipped) {
      unequipBtn = '<button class="btn btn-secondary" id="btn-item-unequip">卸下</button>';
    }

    /* main stats */
    var statsHtml = '';
    if (item.stats) {
      var statKeys = Object.keys(item.stats);
      for (var i = 0; i < statKeys.length; i++) {
        var sk = statKeys[i];
        if (item.stats[sk]) {
          statsHtml += '<div class="item-stat">' + this._statName(sk) + ': +' + item.stats[sk] + '</div>';
        }
      }
    }
    /* pentad stats for weapons */
    if (item.pentad) {
      var pentadKeys = Object.keys(item.pentad);
      for (var pi = 0; pi < pentadKeys.length; pi++) {
        var pk = pentadKeys[pi];
        if (item.pentad[pk]) {
          statsHtml += '<div class="item-pentad">' + this._statName(pk) + ': +' + item.pentad[pk] + '</div>';
        }
      }
    }

    /* affixes */
    var affixHtml = '';
    if (item.affixes && item.affixes.length > 0) {
      affixHtml += '<div class="item-affixes">';
      affixHtml += '<h4>詞綴</h4>';
      for (var ai = 0; ai < item.affixes.length; ai++) {
        var af = item.affixes[ai];
        affixHtml += '<div class="item-affix">' + this._esc(af.name) + ': ' + af.value + '</div>';
      }
      affixHtml += '</div>';
    }

    var html = '<div class="modal-box item-detail-box">';
    html += '<div class="item-detail-header">';
    html += '<div class="item-detail-tier">' + tierLabel + '</div>';
    html += '<div class="item-detail-name">' + this._esc(item.name) + enhanceStr + '</div>';
    html += '<div class="item-detail-slot">' + slotName + '</div>';
    html += '</div>';
    if (item.desc) {
      html += '<div class="item-detail-desc">' + this._esc(item.desc) + '</div>';
    }
    html += '<div class="item-detail-stats">' + statsHtml + '</div>';
    html += affixHtml;
    if (item.damage) {
      html += '<div class="item-detail-damage">傷害: ' + item.damage + '</div>';
    }
    if (item.setBonus) {
      html += '<div class="item-detail-set">套裝效果: ' + this._esc(item.setBonus) + '</div>';
    }
    html += '<div class="item-detail-decompose">分解價值: ' + (item.decomposeValue || 1) + ' 碎片</div>';
    html += '<div class="modal-actions">';
    html += equipBtn + unequipBtn + decomposeBtn;
    html += '<button class="btn btn-secondary" id="btn-item-close">關閉</button>';
    html += '</div></div>';

    overlay.innerHTML = html;
    document.body.appendChild(overlay);

    /* events */
    var closeBtn = overlay.querySelector('#btn-item-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function() { overlay.remove(); });
    }
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) overlay.remove();
    });

    var equipBtnEl = overlay.querySelector('#btn-item-equip');
    if (equipBtnEl) {
      equipBtnEl.addEventListener('click', function() {
        self._equipFromWarehouse(whIdx, item);
        overlay.remove();
      });
    }

    var unequipBtnEl = overlay.querySelector('#btn-item-unequip');
    if (unequipBtnEl) {
      unequipBtnEl.addEventListener('click', function() {
        self._unequipItem(item);
        overlay.remove();
      });
    }

    var decomposeBtnEl = overlay.querySelector('#btn-item-decompose');
    if (decomposeBtnEl) {
      decomposeBtnEl.addEventListener('click', function() {
        self._decomposeSingle(whIdx, item);
        overlay.remove();
      });
    }
  },

  _equipFromWarehouse(whIdx, item) {
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    var oldItemId = c.equipped ? c.equipped[item.slot] : null;
    if (!c.equipped) c.equipped = {};
    c.equipped[item.slot] = item.id;
    game.state.warehouse.splice(whIdx, 1);
    if (oldItemId) {
      var oldItem = (GAME_DATA && GAME_DATA.items) ? GAME_DATA.items[oldItemId] : null;
      if (oldItem) game.state.warehouse.push(oldItem);
    }
    SaveManager.save(game.currentSlot, game.state);
    this.showMessage('已裝備 ' + item.name);
    this.renderEquipTab();
    this.renderCharacterBar();
  },

  _unequipItem(item) {
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    if (!c.equipped) return;
    c.equipped[item.slotName || item.slot] = null;
    game.state.warehouse.push(item);
    SaveManager.save(game.currentSlot, game.state);
    this.showMessage('已卸下 ' + item.name);
    this.renderEquipTab();
    this.renderCharacterBar();
  },

  _decomposeSingle(whIdx, item) {
    var self = this;
    this.showConfirm('確定要分解 ' + item.name + ' 嗎？', function() {
      var c = game.state.chars[game.activeCharIndex];
      game.state.warehouse.splice(whIdx, 1);
      c.fragments = (c.fragments || 0) + (item.decomposeValue || 1);
      SaveManager.save(game.currentSlot, game.state);
      self.showMessage('分解完成，獲得 ' + (item.decomposeValue || 1) + ' 個碎片');
      self.renderEquipTab();
    });
  },

  /* ============================================================
     TOAST MESSAGE
     ============================================================ */
  showMessage(text, duration) {
    var dur = duration || 2000;
    var existing = document.getElementById('toast-message');
    if (existing) existing.remove();
    if (this._toastTimer) clearTimeout(this._toastTimer);

    var toast = document.createElement('div');
    toast.id = 'toast-message';
    toast.className = 'toast-message';
    toast.textContent = text;
    document.body.appendChild(toast);

    var self = this;
    requestAnimationFrame(function() {
      toast.classList.add('show');
    });

    this._toastTimer = setTimeout(function() {
      toast.classList.remove('show');
      setTimeout(function() { toast.remove(); }, 300);
    }, dur);
  },

  /* ============================================================
     CONFIRM DIALOG
     ============================================================ */
  showConfirm(text, onYes, onNo) {
    var self = this;
    var existing = document.getElementById('modal-confirm');
    if (existing) existing.remove();

    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'modal-confirm';
    overlay.innerHTML =
      '<div class="modal-box modal-confirm">' +
        '<div class="confirm-text">' + this._esc(text) + '</div>' +
        '<div class="modal-actions">' +
          '<button class="btn btn-secondary" id="confirm-no">取消</button>' +
          '<button class="btn btn-primary" id="confirm-yes">確定</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);

    overlay.querySelector('#confirm-yes').addEventListener('click', function() {
      overlay.remove();
      if (onYes) onYes();
    });
    overlay.querySelector('#confirm-no').addEventListener('click', function() {
      overlay.remove();
      if (onNo) onNo();
    });
  },

  /* ============================================================
     OFFLINE REPORT
     ============================================================ */
  showOfflineReport(earnings) {
    if (!earnings) return;
    var self = this;
    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'modal-offline';

    var html = '<div class="modal-box offline-report">';
    html += '<h2>歡迎回來！</h2>';
    html += '<div class="offline-info">';
    html += '<div class="offline-time">離線時間: ' + this._formatTime(earnings.time || 0) + '</div>';
    if (earnings.gold) html += '<div class="offline-gold">獲得金幣: ' + this._num(earnings.gold) + '</div>';
    if (earnings.exp) html += '<div class="offline-exp">獲得經驗: ' + this._num(earnings.exp) + '</div>';
    if (earnings.items && earnings.items.length > 0) {
      html += '<div class="offline-items">獲得裝備:</div>';
      for (var i = 0; i < earnings.items.length; i++) {
        var it = earnings.items[i];
        html += '<div class="offline-item">' + this._esc(it.name) + '</div>';
      }
    }
    html += '</div>';
    html += '<div class="modal-actions">';
    html += '<button class="btn btn-primary" id="btn-offline-ok">確定</button>';
    html += '</div></div>';

    overlay.innerHTML = html;
    document.body.appendChild(overlay);

    overlay.querySelector('#btn-offline-ok').addEventListener('click', function() {
      overlay.remove();
    });
  },

  /* ============================================================
     UPDATE — called every tick
     ============================================================ */
  update() {
    var now = Date.now();
    if (now - this._lastUpdate < 500) return;
    this._lastUpdate = now;

    if (!game.state) return;

    /* update HP/MP bars in combat tab */
    if (game.activeTab === 'combat') {
      var el = document.getElementById('game-content');
      if (el) {
        var c = game.state.chars[game.activeCharIndex];
        if (c) {
          var hpFills = el.querySelectorAll('.hp-fill');
          var mpFills = el.querySelectorAll('.mp-fill');
          hpFills.forEach(function(f) { f.style.width = UI._pct(c.hp, c.maxHp) + '%'; });
          mpFills.forEach(function(f) { f.style.width = UI._pct(c.mp, c.maxMp) + '%'; });

          /* update battle summary */
          var cs = game.combatState || {};
          if (cs.lastSummary) {
            var summaryEl = el.querySelector('.summary-text');
            if (summaryEl) summaryEl.textContent = cs.lastSummary.text;
          }

          /* update combat log */
          var logEl = el.querySelector('.combat-log');
          if (logEl && cs.log) {
            var startIdx = Math.max(0, cs.log.length - 30);
            logEl.innerHTML = '';
            for (var li = startIdx; li < cs.log.length; li++) {
              var entry = cs.log[li];
              var div = document.createElement('div');
              div.className = 'log-entry' + (entry.type ? ' ' + entry.type : '');
              div.textContent = entry.text;
              logEl.appendChild(div);
            }
            logEl.scrollTop = logEl.scrollHeight;
          }
        }
      }
    }

    /* update char bar */
    this._updateCharBarNumbers();
  },

  _updateCharBarNumbers() {
    if (!game.state) return;
    var c = game.state.chars[game.activeCharIndex];
    if (!c) return;
    var bar = document.getElementById('char-bar');
    if (!bar) return;

    var hpFills = bar.querySelectorAll('.hp-fill');
    var mpFills = bar.querySelectorAll('.mp-fill');
    hpFills.forEach(function(f) { f.style.width = UI._pct(c.hp, c.maxHp) + '%'; });
    mpFills.forEach(function(f) { f.style.width = UI._pct(c.mp, c.maxMp) + '%'; });

    var goldEl = bar.querySelector('.char-bar-gold');
    if (goldEl) goldEl.textContent = this._num(c.gold) + ' G';
  },

  /* ============================================================
     HELPER / UTILITY METHODS
     ============================================================ */
  _esc(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  _num(n) {
    if (n === undefined || n === null) return '0';
    return Math.floor(n).toLocaleString();
  },

  _pct(current, max) {
    if (!max || max <= 0) return 0;
    return Math.min(100, Math.max(0, Math.round((current / max) * 100)));
  },

  _className(cls) {
    var names = {
      knight: '騎士', warrior: '戰士', mage: '法師', thief: '盜賊'
    };
    return names[cls] || cls || '未知';
  },

  _weaponTypeName(type) {
    var names = {
      sword: '劍', axe: '斧', spear: '槍', bow: '弓',
      staff: '杖', dagger: '匕首', shield_weapon: '盾劍'
    };
    return names[type] || type || '未知';
  },

  _tierLabel(tier) {
    var labels = {
      t_sugar: '糖果', t_crystal: '水晶', t_flame: '烈焰',
      t_void: '虛空', t_zenith: '天頂'
    };
    return labels[tier] || tier || '';
  },

  _slotName(slot) {
    var names = {
      weapon: '武器', head: '頭盔', body: '上衣', legs: '下褲',
      shoes: '鞋子', shield: '盾牌', accessory: '飾品'
    };
    return names[slot] || slot || '';
  },

  _statName(stat) {
    var names = {
      str: '力量', dex: '敏捷', int: '智力', luk: '幸運',
      atk: '攻擊', def: '防禦', mAtk: '魔法攻擊', mDef: '魔法防禦',
      hp: 'HP', mp: 'MP', critRate: '暴擊率', critDmg: '暴擊傷害',
      speed: '速度', dodge: '閃避', accuracy: '命中',
      hpRegen: 'HP回復', mpRegen: 'MP回復'
    };
    return names[stat] || stat || '';
  },

  _calcDisplayStats(c) {
    if (!c) return { str: 0, dex: 0, int: 0, luk: 0, atk: 0, def: 0, critPct: 0 };
    var training = c.training || {};
    var base = c.stats || {};
    var str = (base.str || 0) + (training.str || 0);
    var dex = (base.dex || 0) + (training.dex || 0);
    var intVal = (base.int || 0) + (training.int || 0);
    var luk = (base.luk || 0) + (training.luk || 0);

    /* add equipment bonuses */
    var equipped = c.equipped || {};
    var items = (GAME_DATA && GAME_DATA.items) ? GAME_DATA.items : {};
    var atk = 0, def = 0, critPct = 0;
    var equipSlots = ['weapon', 'head', 'body', 'legs', 'shoes', 'shield', 'accessory'];
    for (var i = 0; i < equipSlots.length; i++) {
      var itemId = equipped[equipSlots[i]];
      var item = items[itemId];
      if (item && item.stats) {
        if (item.stats.atk) atk += item.stats.atk;
        if (item.stats.def) def += item.stats.def;
        if (item.stats.str) str += item.stats.str;
        if (item.stats.dex) dex += item.stats.dex;
        if (item.stats.int) intVal += item.stats.int;
        if (item.stats.luk) luk += item.stats.luk;
        if (item.stats.critRate) critPct += item.stats.critRate;
      }
    }

    atk += Math.floor(str * 2 + intVal * 0.5);
    def += Math.floor(dex * 0.5 + str * 0.3);

    return { str: str, dex: dex, int: intVal, luk: luk, atk: atk, def: def, critPct: Math.min(critPct + Math.floor(luk * 0.3), 80) };
  },

  _getItemStatSummary(item) {
    if (!item) return '';
    var parts = [];
    var stats = item.stats || {};
    var statKeys = Object.keys(stats);
    for (var i = 0; i < statKeys.length; i++) {
      if (stats[statKeys[i]]) {
        parts.push(this._statName(statKeys[i]) + ' +' + stats[statKeys[i]]);
      }
    }
    return parts.join(' / ') || '無屬性';
  },

  _getTitle(achievements, c) {
    if (!achievements || !achievements.titles) return '';
    var titles = achievements.titles;
    return titles.length > 0 ? titles[0] : '';
  },

  _getAchievementProgress(achId, c) {
    var ach = (GAME_DATA && GAME_DATA.achievements) ? GAME_DATA.achievements[achId] : null;
    if (!ach) return 0;
    var stats = c.stats || {};
    if (ach.type === 'kills') return Math.min(100, Math.floor(((stats.kills || 0) / (ach.target || 1)) * 100));
    if (ach.type === 'bossKills') return Math.min(100, Math.floor(((stats.bossKills || 0) / (ach.target || 1)) * 100));
    if (ach.type === 'gold') return Math.min(100, Math.floor(((stats.totalGold || 0) / (ach.target || 1)) * 100));
    if (ach.type === 'level') return Math.min(100, Math.floor((c.lv / (ach.target || 1)) * 100));
    if (ach.type === 'stage') return Math.min(100, Math.floor(((stats.maxStageCleared || 0) / (ach.target || 1)) * 100));
    if (ach.type === 'damage') return Math.min(100, Math.floor(((stats.highestDamage || 0) / (ach.target || 1)) * 100));
    if (ach.type === 'crits') return Math.min(100, Math.floor(((stats.crits || 0) / (ach.target || 1)) * 100));
    if (ach.type === 'loginDays') return Math.min(100, Math.floor(((stats.loginDays || 0) / (ach.target || 1)) * 100));
    return 0;
  },

  _formatTime(seconds) {
    var h = Math.floor(seconds / 3600);
    var m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return h + '小時' + m + '分鐘';
    return m + '分鐘';
  },

  _getTodayStr() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }
};
