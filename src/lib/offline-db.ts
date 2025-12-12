import { openDB, DBSchema, IDBPDatabase } from "idb";

interface InkFlowDB extends DBSchema {
  documents: {
    key: string;
    value: {
      id: string;
      title: string;
      content: string;
      status: string;
      updatedAt: number;
      syncStatus: "synced" | "pending" | "conflict";
      serverUpdatedAt?: number;
    };
    indexes: { "by-sync-status": string };
  };
  assets: {
    key: string;
    value: {
      id: string;
      type: string;
      content: string;
      note?: string;
      tags?: string[];
      createdAt: number;
      syncStatus: "synced" | "pending";
    };
  };
  settings: {
    key: string;
    value: any;
  };
}

let dbPromise: Promise<IDBPDatabase<InkFlowDB>> | null = null;

export async function getDB() {
  if (typeof window === "undefined") return null;
  
  if (!dbPromise) {
    dbPromise = openDB<InkFlowDB>("inkflow-offline", 1, {
      upgrade(db) {
        // Documents store
        const docStore = db.createObjectStore("documents", { keyPath: "id" });
        docStore.createIndex("by-sync-status", "syncStatus");

        // Assets store
        db.createObjectStore("assets", { keyPath: "id" });

        // Settings store
        db.createObjectStore("settings");
      },
    });
  }
  return dbPromise;
}

// Document operations
export async function saveDocumentOffline(document: {
  id: string;
  title: string;
  content: string;
  status: string;
  updatedAt: number;
}) {
  const db = await getDB();
  if (!db) return;

  const existing = await db.get("documents", document.id);
  
  await db.put("documents", {
    ...document,
    syncStatus: "pending",
    serverUpdatedAt: existing?.serverUpdatedAt,
  });
}

export async function getDocumentOffline(id: string) {
  const db = await getDB();
  if (!db) return null;
  return db.get("documents", id);
}

export async function getAllDocumentsOffline() {
  const db = await getDB();
  if (!db) return [];
  return db.getAll("documents");
}

export async function getPendingDocuments() {
  const db = await getDB();
  if (!db) return [];
  return db.getAllFromIndex("documents", "by-sync-status", "pending");
}

export async function markDocumentSynced(id: string, serverUpdatedAt: number) {
  const db = await getDB();
  if (!db) return;

  const doc = await db.get("documents", id);
  if (doc) {
    await db.put("documents", {
      ...doc,
      syncStatus: "synced",
      serverUpdatedAt,
    });
  }
}

export async function deleteDocumentOffline(id: string) {
  const db = await getDB();
  if (!db) return;
  await db.delete("documents", id);
}

// Settings operations
export async function saveSetting(key: string, value: any) {
  const db = await getDB();
  if (!db) return;
  await db.put("settings", value, key);
}

export async function getSetting(key: string) {
  const db = await getDB();
  if (!db) return null;
  return db.get("settings", key);
}

// Check online status
export function isOnline() {
  return typeof navigator !== "undefined" ? navigator.onLine : true;
}

// Listen for online/offline events
export function onOnlineStatusChange(callback: (online: boolean) => void) {
  if (typeof window === "undefined") return () => {};

  const handleOnline = () => callback(true);
  const handleOffline = () => callback(false);

  window.addEventListener("online", handleOnline);
  window.addEventListener("offline", handleOffline);

  return () => {
    window.removeEventListener("online", handleOnline);
    window.removeEventListener("offline", handleOffline);
  };
}
