// IndexedDB wrapper for offline storage
const DB_NAME = 'attendance_db';
const DB_VERSION = 1;
const STORE_NAME = 'attendance_records';

export const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'sessionId' });
      }
    };
  });
};

export const saveAttendanceRecord = async (record) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(record);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
};

export const getAttendanceRecords = async () => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
};

export const syncAttendanceRecords = async (api) => {
  try {
    const records = await getAttendanceRecords();
    // Sync with server when online
    for (const record of records) {
      if (!record.synced) {
        await api.syncAttendanceRecord(record);
        // Mark as synced in IndexedDB
        await saveAttendanceRecord({ ...record, synced: true });
      }
    }
    return true;
  } catch (error) {
    console.error('Error syncing records:', error);
    return false;
  }
};