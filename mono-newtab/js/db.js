/* IndexedDB local. Nada aqui sai do perfil do browser. */

const DB_NAME = "mono-newtab";
const DB_VERSION = 2;

let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!("indexedDB" in globalThis)) {
      reject(new Error("IndexedDB indisponível neste contexto"));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "key" });
      }
      if (!db.objectStoreNames.contains("wallpapers")) {
        const store = db.createObjectStore("wallpapers", { keyPath: "id" });
        store.createIndex("addedAt", "addedAt");
      }
      if (!db.objectStoreNames.contains("daily")) {
        db.createObjectStore("daily", { keyPath: "date" });
      }
      if (!db.objectStoreNames.contains("bookmarks")) {
        const store = db.createObjectStore("bookmarks", { keyPath: "id" });
        store.createIndex("addedAt", "addedAt");
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };
    request.onerror = () => reject(request.error || new Error("erro a abrir IndexedDB"));
    request.onblocked = () => reject(new Error("IndexedDB bloqueada por outra aba"));
  });
  return dbPromise;
}

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("pedido IndexedDB falhou"));
  });
}

function transactionDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("transação IndexedDB falhou"));
    tx.onabort = () => reject(tx.error || new Error("transação IndexedDB abortada"));
  });
}

async function get(storeName, key) {
  const db = await openDB();
  const tx = db.transaction(storeName, "readonly");
  const result = await requestToPromise(tx.objectStore(storeName).get(key));
  await transactionDone(tx);
  return result;
}

async function getAll(storeName) {
  const db = await openDB();
  const tx = db.transaction(storeName, "readonly");
  const result = await requestToPromise(tx.objectStore(storeName).getAll());
  await transactionDone(tx);
  return result || [];
}

async function put(storeName, value) {
  const db = await openDB();
  const tx = db.transaction(storeName, "readwrite");
  const result = await requestToPromise(tx.objectStore(storeName).put(value));
  await transactionDone(tx);
  return result;
}

async function remove(storeName, key) {
  const db = await openDB();
  const tx = db.transaction(storeName, "readwrite");
  await requestToPromise(tx.objectStore(storeName).delete(key));
  await transactionDone(tx);
}

async function clear(storeName) {
  const db = await openDB();
  const tx = db.transaction(storeName, "readwrite");
  await requestToPromise(tx.objectStore(storeName).clear());
  await transactionDone(tx);
}

/* ---------- definições ---------- */

export async function loadSettings() {
  const row = await get("settings", "app");
  return row?.value ?? null;
}

export async function saveSettings(value) {
  await put("settings", { key: "app", value });
}

/* ---------- wallpapers ---------- */

export async function putWallpaper(wallpaper) {
  return put("wallpapers", wallpaper);
}

export async function getWallpaper(id) {
  return get("wallpapers", id);
}

export async function getAllWallpapers() {
  const all = await getAll("wallpapers");
  return all.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
}

export async function deleteWallpaper(id) {
  await remove("wallpapers", id);
}

export async function clearWallpapers() {
  await clear("wallpapers");
}

/* ---------- imagem diária ---------- */

export async function getDaily(date) {
  return get("daily", date);
}

export async function putDaily(entry) {
  await put("daily", entry);
}

export async function getAllDaily() {
  return getAll("daily");
}

export async function pruneDaily(keep = 12) {
  const all = await getAll("daily");
  const sorted = all.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const stale = sorted.slice(keep);
  await Promise.all(stale.map((entry) => remove("daily", entry.date)));
}

export async function clearDaily() {
  await clear("daily");
}

/* ---------- armazenamento ---------- */

export async function storageEstimate() {
  try {
    if (navigator.storage?.estimate) return await navigator.storage.estimate();
  } catch {
    /* noop */
  }
  return null;
}

/* ---------- bookmarks ---------- */

export async function getAllBookmarks() {
  const all = await getAll("bookmarks");
  return all.sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
}

export async function putBookmark(bookmark) {
  return put("bookmarks", bookmark);
}

export async function deleteBookmark(id) {
  await remove("bookmarks", id);
}

export async function clearBookmarks() {
  await clear("bookmarks");
}
