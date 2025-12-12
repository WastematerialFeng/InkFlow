"use client";

import { useState, useEffect, useCallback } from "react";
import {
  isOnline,
  onOnlineStatusChange,
  saveDocumentOffline,
  getDocumentOffline,
  getPendingDocuments,
  markDocumentSynced,
} from "@/lib/offline-db";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

export function useOnlineStatus() {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setOnline(isOnline());
    return onOnlineStatusChange(setOnline);
  }, []);

  return online;
}

export function useOfflineDocument(documentId: string) {
  const online = useOnlineStatus();
  const updateDocument = useMutation(api.documents.update);
  const [isSyncing, setIsSyncing] = useState(false);

  const saveOffline = useCallback(
    async (data: { title: string; content: string; status: string }) => {
      await saveDocumentOffline({
        id: documentId,
        ...data,
        updatedAt: Date.now(),
      });
    },
    [documentId]
  );

  const syncPending = useCallback(async () => {
    if (!online || isSyncing) return;

    setIsSyncing(true);
    try {
      const pending = await getPendingDocuments();
      
      for (const doc of pending) {
        try {
          await updateDocument({
            id: doc.id as Id<"documents">,
            title: doc.title,
            content: doc.content,
            status: doc.status as any,
          });
          await markDocumentSynced(doc.id, Date.now());
        } catch (error) {
          console.error("Failed to sync document:", doc.id, error);
        }
      }
    } finally {
      setIsSyncing(false);
    }
  }, [online, isSyncing, updateDocument]);

  // Auto-sync when coming back online
  useEffect(() => {
    if (online) {
      syncPending();
    }
  }, [online, syncPending]);

  return {
    online,
    isSyncing,
    saveOffline,
    syncPending,
  };
}
