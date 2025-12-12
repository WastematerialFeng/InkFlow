"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useTranslation } from "@/i18n/client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, RotateCcw, PenLine } from "lucide-react";

export default function TrashPage() {
  const { t } = useTranslation();
  const archivedDocuments = useQuery(api.documents.getArchived, {});
  const restoreDocument = useMutation(api.documents.restore);
  const deleteDocument = useMutation(api.documents.remove);

  return (
    <div className="container mx-auto max-w-4xl p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Trash2 className="h-8 w-8" />
          {t("trash.title")}
        </h1>
        <p className="text-muted-foreground mt-1">{t("trash.description")}</p>
      </div>

      {archivedDocuments === undefined ? (
        <div className="space-y-2">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : archivedDocuments.length === 0 ? (
        <div className="text-center py-12">
          <Trash2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-medium mb-2">{t("trash.empty")}</h3>
        </div>
      ) : (
        <div className="space-y-2">
          {archivedDocuments.map((doc) => (
            <div
              key={doc._id}
              className="flex items-center justify-between p-4 rounded-lg border"
            >
              <div className="flex items-center gap-3">
                <PenLine className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="font-medium">{doc.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(doc.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => restoreDocument({ id: doc._id })}
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  {t("trash.restore")}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteDocument({ id: doc._id })}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  {t("trash.deletePermanently")}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
