/* ==========================================================================
   AnimAI Studio — Local Browser Storage (IndexedDB Gallery + Prefs)
   Zero server, zero account: everything stays privately on this device.
   ========================================================================== */

const DB_NAME = "AnimAIGalleryDB";
const DB_VERSION = 1;
const STORE_NAME = "images";

const PREF_KEYS = {
  theme: "animai_theme",
  lang: "animai_lang",
  hordeKey: "animai_horde_key",
  pollLastAt: "animai_poll_last_at",
};

let dbPromise = null;

function openGalleryDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB not supported"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (ev) => {
      const db = ev.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function saveImageRecord(record) {
  try {
    const db = await openGalleryDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("Could not save to IndexedDB:", err);
    return record;
  }
}

async function listImageRecords() {
  try {
    const db = await openGalleryDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? req.result : [];
        rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn("Could not read IndexedDB:", err);
    return [];
  }
}

async function deleteImageRecord(id) {
  try {
    const db = await openGalleryDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("Could not delete from IndexedDB:", err);
    return false;
  }
}

async function clearGalleryRecords() {
  try {
    const db = await openGalleryDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("Could not clear IndexedDB:", err);
    return false;
  }
}

function getPref(key, fallback = "") {
  try {
    const val = localStorage.getItem(PREF_KEYS[key] || key);
    return val === null ? fallback : val;
  } catch {
    return fallback;
  }
}

function setPref(key, value) {
  try {
    localStorage.setItem(PREF_KEYS[key] || key, String(value));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function removePref(key) {
  try {
    localStorage.removeItem(PREF_KEYS[key] || key);
  } catch {
    // Ignore
  }
}

window.AnimAIStorage = {
  saveImageRecord,
  listImageRecords,
  deleteImageRecord,
  clearGalleryRecords,
  getPref,
  setPref,
  removePref,
};
