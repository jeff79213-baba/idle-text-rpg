const ChatSystem = (() => {
  let db = null;
  let messagingRef = null;
  let leaderboardRef = null;
  let messagesUnsub = null;
  let cachedMessages = [];
  let connected = false;
  let lastSendTime = 0;
  const RATE_LIMIT_MS = 3000;
  const MAX_MSG_LEN = 200;
  const MAX_LEADERBOARD = 50;
  const MAX_CACHED_MESSAGES = 100;

  function init() {
    try {
      if (typeof firebase !== 'undefined' && firebase.database) {
        db = firebase.database();
        messagingRef = db.ref('chat/messages');
        leaderboardRef = db.ref('chat/leaderboard');
        connected = true;
        console.log('[ChatSystem] Firebase 已連線');
      } else {
        console.log('[ChatSystem] Firebase 不可用，聊天/排行榜已停用');
      }
    } catch (e) {
      console.warn('[ChatSystem] 初始化失敗:', e);
      connected = false;
    }
  }

  function isConnected() {
    return connected;
  }

  function sendMessage(playerName, text) {
    if (!connected || !messagingRef) return false;
    if (!playerName || !text) return false;

    const now = Date.now();
    if (now - lastSendTime < RATE_LIMIT_MS) return false;

    const trimmed = text.trim().slice(0, MAX_MSG_LEN);
    if (!trimmed) return false;

    messagingRef.push({
      sender: playerName.slice(0, 20),
      text: trimmed,
      ts: firebase.database.ServerValue.TIMESTAMP
    }).catch(e => console.warn('[ChatSystem] 發送失敗:', e));

    lastSendTime = now;
    return true;
  }

  function listenMessages(callback) {
    if (!connected || !messagingRef) return () => {};

    const query = messagingRef.orderByChild('ts').limitToLast(50);

    const handler = query.on('child_added', snap => {
      const msg = snap.val();
      if (msg) {
        cachedMessages.push(msg);
        if (cachedMessages.length > MAX_CACHED_MESSAGES) {
          cachedMessages = cachedMessages.slice(-MAX_CACHED_MESSAGES);
        }
        if (typeof callback === 'function') callback(msg);
      }
    });

    messagesUnsub = () => {
      query.off('child_added', handler);
      messagesUnsub = null;
    };

    return messagesUnsub;
  }

  function getChatMessages() {
    return cachedMessages.slice();
  }

  function uploadStats(playerName, level, power, mapName) {
    if (!connected || !leaderboardRef || !playerName) return false;

    const safeName = playerName.replace(/[.#$[\]/]/g, '_').slice(0, 20);
    const entry = {
      name: playerName.slice(0, 20),
      level: level || 1,
      power: power || 0,
      map: mapName || '未知',
      updatedAt: firebase.database.ServerValue.TIMESTAMP
    };

    leaderboardRef.child(safeName).set(entry)
      .catch(e => console.warn('[ChatSystem] 排行榜上傳失敗:', e));

    return true;
  }

  function getLeaderboard(callback) {
    if (!connected || !leaderboardRef) {
      if (typeof callback === 'function') callback([]);
      return () => {};
    }

    const query = leaderboardRef.orderByChild('power').limitToLast(MAX_LEADERBOARD);

    query.once('value', snap => {
      const results = [];
      snap.forEach(child => {
        results.push(child.val());
      });
      results.reverse();
      if (typeof callback === 'function') callback(results);
    }).catch(e => {
      console.warn('[ChatSystem] 排行榜讀取失敗:', e);
      if (typeof callback === 'function') callback([]);
    });

    return () => {};
  }

  function disconnect() {
    if (messagesUnsub) {
      messagesUnsub();
    }
    cachedMessages = [];
    connected = false;
    db = null;
    messagingRef = null;
    leaderboardRef = null;
    console.log('[ChatSystem] 已斷線');
  }

  init();

  return {
    isConnected,
    sendMessage,
    listenMessages,
    getChatMessages,
    uploadStats,
    getLeaderboard,
    disconnect
  };
})();
