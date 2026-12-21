(function (root) {
  const DB_NAME = 'eve_matcha_media_v1';
  const DB_VERSION = 1;
  const PHOTO_STORE = 'photos';
  let dbPromise = null;

  function openMediaDb() {
    if (dbPromise) return dbPromise;
    if (typeof indexedDB === 'undefined') {
      return Promise.resolve(null);
    }
    const pending = new Promise((resolve) => {
      let settled = false;
      const fail = () => {
        if (settled) return;
        settled = true;
        if (dbPromise === pending) dbPromise = null;
        resolve(null);
      };
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(PHOTO_STORE)) {
            db.createObjectStore(PHOTO_STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => {
          if (settled) return;
          settled = true;
          const db = req.result;
          db.onclose = () => {
            if (dbPromise === pending) dbPromise = null;
          };
          db.onversionchange = () => {
            try { db.close(); } catch (e) {}
            if (dbPromise === pending) dbPromise = null;
          };
          resolve(db);
        };
        req.onerror = fail;
        req.onblocked = fail;
      } catch (e) {
        fail();
      }
    });
    dbPromise = pending;
    return pending;
  }

  async function loadAllPhotos() {
    const db = await openMediaDb();
    if (!db) return null;
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        resolve(val);
      };
      try {
        const tx = db.transaction(PHOTO_STORE, 'readonly');
        const store = tx.objectStore(PHOTO_STORE);
        const req = store.getAll();
        req.onsuccess = () => {
          const list = Array.isArray(req.result) ? req.result : [];
          list.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0) || String(b.id || '').localeCompare(String(a.id || '')));
          done(list);
        };
        req.onerror = () => done(null);
        tx.onerror = () => done(null);
        tx.onabort = () => done(null);
      } catch (e) {
        done(null);
      }
    });
  }

  async function savePhoto(photo) {
    const db = await openMediaDb();
    if (!db) return { ok: false, fallback: true };
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        resolve(val);
      };
      try {
        const tx = db.transaction(PHOTO_STORE, 'readwrite');
        tx.objectStore(PHOTO_STORE).put({ createdAt: Date.now(), ...photo });
        tx.oncomplete = () => done({ ok: true });
        tx.onerror = () => done({ ok: false, error: tx.error });
        tx.onabort = () => done({ ok: false, error: tx.error || new Error('Transaction aborted') });
      } catch (e) {
        done({ ok: false, error: e });
      }
    });
  }

  async function deletePhoto(id) {
    const db = await openMediaDb();
    if (!db) return { ok: false, fallback: true };
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        resolve(val);
      };
      try {
        const tx = db.transaction(PHOTO_STORE, 'readwrite');
        tx.objectStore(PHOTO_STORE).delete(id);
        tx.oncomplete = () => done({ ok: true });
        tx.onerror = () => done({ ok: false, error: tx.error });
        tx.onabort = () => done({ ok: false, error: tx.error || new Error('Transaction aborted') });
      } catch (e) {
        done({ ok: false, error: e });
      }
    });
  }

  async function replaceAllPhotos(photos) {
    const db = await openMediaDb();
    if (!db) return { ok: false, fallback: true };
    const list = Array.isArray(photos) ? photos : [];
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        resolve(val);
      };
      try {
        const tx = db.transaction(PHOTO_STORE, 'readwrite');
        const store = tx.objectStore(PHOTO_STORE);
        store.clear();
        const now = Date.now();
        list.forEach((p, idx) => {
          if (p && p.id && p.dataUrl) {
            store.put({ createdAt: p.createdAt || (now - idx), ...p });
          }
        });
        tx.oncomplete = () => done({ ok: true });
        tx.onerror = () => done({ ok: false, error: tx.error });
        tx.onabort = () => done({ ok: false, error: tx.error || new Error('Transaction aborted') });
      } catch (e) {
        done({ ok: false, error: e });
      }
    });
  }

  function saveAppState(storageKey, state, { includePhotosInLocalStorage = false } = {}) {
    try {
      const toPersist = includePhotosInLocalStorage ? state : { ...state, photos: [] };
      const serialized = JSON.stringify(toPersist);
      localStorage.setItem(storageKey, serialized);
      return { ok: true, bytes: serialized.length * 2 };
    } catch (err) {
      const isQuota =
        err &&
        (err.name === 'QuotaExceededError' ||
          err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
          err.code === 22 ||
          err.code === 1014);
      return { ok: false, quotaExceeded: Boolean(isQuota), error: err };
    }
  }

  function getLocalStorageUsage(storageKey) {
    try {
      const raw = localStorage.getItem(storageKey) || '';
      const bytes = raw.length * 2;
      const limitBytes = 4.5 * 1024 * 1024;
      const pct = Math.min(100, Number(((bytes / limitBytes) * 100).toFixed(1)));
      return { bytes, kb: Number((bytes / 1024).toFixed(1)), pct };
    } catch (e) {
      return { bytes: 0, kb: 0, pct: 0 };
    }
  }

  root.EVE_MATCHA_STORAGE = {
    openMediaDb,
    loadAllPhotos,
    savePhoto,
    deletePhoto,
    replaceAllPhotos,
    saveAppState,
    getLocalStorageUsage
  };
})(typeof window !== 'undefined' ? window : globalThis);
