import {
  customProductsKey,
  recipesStorageKey,
  productStorageKeyPrefix,
} from "../domain/productionData.js";

const databaseName = "porsichand-local";
const databaseVersion = 1;
const recordsStore = "records";
const migrationMarker = "system:legacy-local-storage-migrated";

let databasePromise;

const openDatabase = () => {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, databaseVersion);

      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(recordsStore)) {
          database.createObjectStore(recordsStore, { keyPath: "key" });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("IndexedDB is blocked."));
    }).catch((error) => {
      databasePromise = undefined;
      throw error;
    });
  }

  return databasePromise;
};

const requestResult = (request) =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

export const getLocalRecord = async (key) => {
  const database = await openDatabase();
  const transaction = database.transaction(recordsStore, "readonly");
  const record = await requestResult(transaction.objectStore(recordsStore).get(key));
  return record?.value;
};

export const setLocalRecord = async (key, value) => {
  const database = await openDatabase();
  const transaction = database.transaction(recordsStore, "readwrite");
  transaction.objectStore(recordsStore).put({ key, value });
  await new Promise((resolve, reject) => {
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
};

export const deleteLocalRecord = async (key) => {
  const database = await openDatabase();
  const transaction = database.transaction(recordsStore, "readwrite");
  transaction.objectStore(recordsStore).delete(key);
  await new Promise((resolve, reject) => {
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
};

export const migrateLegacyLocalStorage = async () => {
  const database = await openDatabase();
  const legacyRecords = [];

  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (
        key !== customProductsKey &&
        key !== recipesStorageKey &&
        !key?.startsWith(productStorageKeyPrefix)
      ) {
        continue;
      }

      const serializedValue = localStorage.getItem(key);
      if (serializedValue === null) continue;

      try {
        legacyRecords.push({ key, value: JSON.parse(serializedValue) });
      } catch {
        // Keep malformed legacy data untouched in localStorage for recovery.
      }
    }
  } catch {
    // Storage may be unavailable in restricted browser contexts.
  }

  const transaction = database.transaction(recordsStore, "readwrite");
  const store = transaction.objectStore(recordsStore);
  const migrationRequest = store.get(migrationMarker);

  migrationRequest.onsuccess = () => {
    if (migrationRequest.result) return;
    legacyRecords.forEach((record) => store.put(record));
    store.put({ key: migrationMarker, value: true });
  };

  await new Promise((resolve, reject) => {
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
};
