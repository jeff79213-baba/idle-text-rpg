// 03-rng.js — Mulberry32 seeded RNG
// Deterministic random for reproducible game state

const RNG = (() => {
  let _rng = null;

  function createRNG(seed) {
    let s = seed | 0;
    return function () {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashString(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
    }
    return h;
  }

  return {
    init(seed) {
      const s =
        typeof seed === "number" ? seed : hashString(String(seed));
      _rng = createRNG(s);
    },

    /** Seeded RNG from playerId + date string (offline calculation) */
    initDaily(playerId, dateStr) {
      this.init(playerId + "|" + dateStr);
    },

    /** 0~1 float */
    random() {
      if (!_rng) this.init(0);
      return _rng();
    },

    /** Integer in [min, max] inclusive */
    randomInt(min, max) {
      return Math.floor(this.random() * (max - min + 1)) + min;
    },

    /** true if random() < rate */
    chance(rate) {
      return this.random() < rate;
    },

    /** Random element from array */
    pick(arr) {
      return arr[Math.floor(this.random() * arr.length)];
    },

    /** Fisher-Yates shuffle (returns copy) */
    shuffle(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(this.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },

    /** Weighted random pick from items array using weights array */
    weightedPick(items, weights) {
      let total = 0;
      for (let i = 0; i < weights.length; i++) total += weights[i];
      let r = this.random() * total;
      for (let i = 0; i < items.length; i++) {
        r -= weights[i];
        if (r <= 0) return items[i];
      }
      return items[items.length - 1];
    },

    /** Current internal seed state (for debugging / save) */
    seed() {
      return _rng ? _rng : null;
    },
  };
})();
