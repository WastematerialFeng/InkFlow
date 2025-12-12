"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/i18n/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
import { Plus, LayoutGrid, List, PenLine, GripVertical } from "lucide-react";

type Status = "draft" | "polishing" | "finished" | "published";

const statusConfig: Record<Status, { color: string; bgColor: string }> = {
  draft: { color: "text-zinc-700 dark:text-zinc-300", bgColor: "bg-zinc-100 dark:bg-zinc-800" },
  polishing: { color: "text-yellow-700 dark:text-yellow-300", bgColor: "bg-yellow-100 dark:bg-yellow-900/30" },
  finished: { color: "text-green-700 dark:text-green-300", bgColor: "bg-green-100 dark:bg-green-900/30" },
  published: { color: "text-blue-700 dark:text-blue-300", bgColor: "bg-blue-100 dark:bg-blue-900/30" },
};

interface DocumentCardProps {
  id: string;
  title: string;
  status: Status;
  updatedAt: number;
  onClick: () => void;
}

function SortableDocumentCard({ id, title, status, updatedAt, onClick }: DocumentCardProps) {
  const { t } = useTranslation();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const statusLabels: Record<Status, string> = {
    draft: t("documents.draft"),
    polishing: t("documents.polishing"),
    finished: t("documents.finished"),
    published: t("documents.published"),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white dark:bg-zinc-900 rounded-lg border p-3 cursor-pointer hover:shadow-md transition-shadow"
    >
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-1 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="flex-1 min-w-0" onClick={onClick}>
          <p className="font-medium truncate">{title}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {new Date(updatedAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}

function KanbanColumn({
  status,
  documents,
  onDocumentClick,
}: {
  status: Status;
  documents: Array<{ _id: Id<"documents">; title: string; status: Status; updatedAt: number }>;
  onDocumentClick: (id: string) => void;
}) {
  const { t } = useTranslation();
  const config = statusConfig[status];

  const statusLabels: Record<Status, string> = {
    draft: t("documents.draft"),
    polishing: t("documents.polishing"),
    finished: t("documents.finished"),
    published: t("documents.published"),
  };

  return (
    <div className={`flex-1 min-w-[280px] rounded-lg ${config.bgColor} p-4`}>
      <div className={`flex items-center justify-between mb-4 ${config.color}`}>
        <h3 className="font-semibold">{statusLabels[status]}</h3>
        <Badge variant="secondary" className="text-xs">
          {documents.length}
        </Badge>
      </div>
      <SortableContext
        items={documents.map((d) => d._id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2">
          {documents.map((doc) => (
            <SortableDocumentCard
              key={doc._id}
              id={doc._id}
              title={doc.title}
              status={doc.status}
              updatedAt={doc.updatedAt}
              onClick={() => onDocumentClick(doc._id)}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

export default function KanbanPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const documents = useQuery(api.documents.list, {});
  const updateDocument = useMutation(api.documents.update);
  const createDocument = useMutation(api.documents.create);

  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleCreateDocument = async () => {
    const id = await createDocument({ title: t("editor.untitled") });
    router.push(`/documents/${id}`);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeDoc = documents?.find((d) => d._id === active.id);
    if (!activeDoc) return;

    // 检查是否拖到了不同的列
    const overColumnStatus = (["draft", "polishing", "finished", "published"] as Status[]).find(
      (status) => {
        const columnDocs = documents?.filter((d) => d.status === status) || [];
        return columnDocs.some((d) => d._id === over.id) || over.id === status;
      }
    );

    if (overColumnStatus && activeDoc.status !== overColumnStatus) {
      await updateDocument({
        id: activeDoc._id,
        status: overColumnStatus,
      });
    }
  };

  const groupedDocuments = {
    draft: documents?.filter((d) => d.status === "draft") || [],
    polishing: documents?.filter((d) => d.status === "polishing") || [],
    finished: documents?.filter((d) => d.status === "finished") || [],
    published: documents?.filter((d) => d.status === "published") || [],
  };

  const activeDocument = activeId ? documents?.find((d) => d._id === activeId) : null;

  if (documents === undefined) {
    return (
      <div className="p-8">
        <div className="flex gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="flex-1 h-96" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">{t("documents.title")}</h1>
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-3"
              onClick={() => router.push("/documents")}
            >
              <List className="h-4 w-4" />
            </Button>
            <Button variant="secondary" size="sm" className="h-8 px-3">
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <Button onClick={handleCreateDocument} className="gap-2">
          <Plus className="h-4 w-4" />
          {t("documents.newDocument")}
        </Button>
      </div>

      <div className="flex-1 overflow-x-auto p-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 min-h-full">
            {(["draft", "polishing", "finished", "published"] as Status[]).map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                documents={groupedDocuments[status]}
                onDocumentClick={(id) => router.push(`/documents/${id}`)}
              />
            ))}
          </div>
          <DragOverlay>
            {activeDocument ? (
              <div className="bg-white dark:bg-zinc-900 rounded-lg border p-3 shadow-lg w-[260px]">
                <div className="flex items-center gap-2">
                  <PenLine className="h-4 w-4 text-muted-foreground" />
                  <p className="font-medium truncate">{activeDocument.title}</p>
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}
