// 02-save.js — Save/Load System with LZString compression and SIG1 anti-tamper

const SaveSystem = (() => {
  const SAVE_PREFIX = "mygame_save_";
  const WAREHOUSE_KEY = "mygame_warehouse_";
  const CHECKPOINT_TS_KEY = "afk_ts_";
  const CHECKPOINT_MAP_KEY = "afk_map_";
  const MAX_SLOTS = 16;
  const SIG_PREFIX = "SIG1:";
  const LZ_PREFIX = "LZ1:";
  const _salt = "qZ3vB8mK2pL5nW7";

  let _currentSlot = 1;
  let _currentGameState = null;
  let _checkpointTimer = null;
  let _autoSaveTimer = null;
  let _visibilityHandler = null;
  let _beforeUnloadHandler = null;

  // djb2 hash — basic anti-tamper, not cryptographic
  function _hash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  }

  function _saveWrap(str) {
    const signed = SIG_PREFIX + str;
    const hash = _hash(signed + _salt);
    return hash + ":" + signed;
  }

  function _saveUnwrap(str) {
    const idx = str.indexOf(":");
    if (idx < 1) return null;
    const storedHash = str.substring(0, idx);
    const payload = str.substring(idx + 1);
    if (!payload.startsWith(SIG_PREFIX)) return null;
    if (_hash(payload + _salt) !== storedHash) return null;
    return payload.substring(SIG_PREFIX.length);
  }

  return {
    SAVE_PREFIX: SAVE_PREFIX,
    WAREHOUSE_KEY: WAREHOUSE_KEY,
    CHECKPOINT_TS_KEY: CHECKPOINT_TS_KEY,
    CHECKPOINT_MAP_KEY: CHECKPOINT_MAP_KEY,
    MAX_SLOTS: MAX_SLOTS,

    setContext: function (slot, gameState) {
      _currentSlot = slot;
      _currentGameState = gameState;
    },

    save: function (slot, gameState) {
      if (slot < 1 || slot > MAX_SLOTS) return false;
      try {
        var data = Object.assign({}, gameState, {
          savedAt: Date.now(),
          version: CONFIG.VERSION
        });
        var json = JSON.stringify(data);
        var wrapped = _saveWrap(json);
        var compressed = LZString.compressToUTF16(wrapped);
        localStorage.setItem(SAVE_PREFIX + slot, LZ_PREFIX + compressed);
        return true;
      } catch (e) {
        console.error("[SaveSystem] Save failed:", e);
        return false;
      }
    },

    load: function (slot) {
      if (slot < 1 || slot > MAX_SLOTS) return null;
      try {
        var raw = localStorage.getItem(SAVE_PREFIX + slot);
        if (!raw) return null;

        var wrapped;
        if (raw.indexOf(LZ_PREFIX) === 0) {
          wrapped = LZString.decompressFromUTF16(raw.substring(LZ_PREFIX.length));
          if (!wrapped) return null;
        } else {
          wrapped = raw;
        }

        var json = _saveUnwrap(wrapped);
        if (json === null) return null;

        return JSON.parse(json);
      } catch (e) {
        console.error("[SaveSystem] Load failed:", e);
        return null;
      }
    },

    autoSave: function () {
      if (!_currentGameState) return false;
      return this.save(_currentSlot, _currentGameState);
    },

    startCheckpoint: function () {
      this.stopCheckpoint();

      _checkpointTimer = setInterval(function () {
        SaveSystem.autoSave();
      }, CONFIG.CHECKPOINT_MS);

      _autoSaveTimer = setInterval(function () {
        SaveSystem.autoSave();
      }, CONFIG.AUTOSAVE_MS);

      _visibilityHandler = function () {
        if (document.visibilityState === "hidden") {
          SaveSystem.autoSave();
        }
      };
      _beforeUnloadHandler = function () {
        SaveSystem.autoSave();
      };

      document.addEventListener("visibilitychange", _visibilityHandler);
      window.addEventListener("beforeunload", _beforeUnloadHandler);
    },

    stopCheckpoint: function () {
      if (_checkpointTimer) { clearInterval(_checkpointTimer); _checkpointTimer = null; }
      if (_autoSaveTimer) { clearInterval(_autoSaveTimer); _autoSaveTimer = null; }
      if (_visibilityHandler) {
        document.removeEventListener("visibilitychange", _visibilityHandler);
        _visibilityHandler = null;
      }
      if (_beforeUnloadHandler) {
        window.removeEventListener("beforeunload", _beforeUnloadHandler);
        _beforeUnloadHandler = null;
      }
    },

    exportSave: function (slot) {
      var gameState = this.load(slot);
      if (!gameState) return false;

      var json = JSON.stringify(gameState, null, 2);
      var wrapped = _saveWrap(json);

      var blob = new Blob([wrapped], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "mygame_save_" + slot + ".json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return true;
    },

    importSave: function (slot, file) {
      return new Promise(function (resolve, reject) {
        if (slot < 1 || slot > MAX_SLOTS) {
          return reject(new Error("Invalid slot: " + slot));
        }

        var reader = new FileReader();
        reader.onload = function (e) {
          try {
            var content = e.target.result;
            var json = _saveUnwrap(content);
            if (json === null) {
              return reject(new Error("Invalid save file or tampered data"));
            }

            var key = SAVE_PREFIX + slot;
            var existing = localStorage.getItem(key);
            if (existing) {
              localStorage.setItem(key + "_backup", existing);
            }

            var gameState = JSON.parse(json);
            var reWrapped = _saveWrap(JSON.stringify(gameState));
            var compressed = LZString.compressToUTF16(reWrapped);
            localStorage.setItem(key, LZ_PREFIX + compressed);

            resolve(gameState);
          } catch (err) {
            reject(err);
          }
        };
        reader.onerror = function () { reject(new Error("Failed to read file")); };
        reader.readAsText(file);
      });
    },

    deleteSave: function (slot) {
      if (slot < 1 || slot > MAX_SLOTS) return false;
      localStorage.removeItem(SAVE_PREFIX + slot);
      localStorage.removeItem(SAVE_PREFIX + slot + "_backup");
      return true;
    },

    getSaveInfo: function (slot) {
      var gameState = this.load(slot);
      if (!gameState) return null;
      return {
        timestamp: gameState.savedAt || null,
        version: gameState.version || "unknown",
        charNames: gameState.charNames || null
      };
    }
  };
})();
