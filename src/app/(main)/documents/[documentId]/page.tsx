"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { TiptapEditor } from "@/components/editor/tiptap-editor";
import { AIAssistant } from "@/components/editor/ai-assistant";
import { VersionHistory } from "@/components/editor/version-history";
import { ExportDialog } from "@/components/export-dialog";
import { WechatPublishDialog } from "@/components/wechat-publish-dialog";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ArrowLeft,
  MoreHorizontal,
  Archive,
  Check,
  Clock,
  Send,
  FileEdit,
  Wifi,
  WifiOff,
  Save,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { useTranslation } from "@/i18n/client";
import { useOnlineStatus } from "@/hooks/use-offline";

const statusIcons = {
  draft: FileEdit,
  polishing: Clock,
  finished: Check,
  published: Send,
};

const statusColors = {
  draft: "bg-zinc-500",
  polishing: "bg-yellow-500",
  finished: "bg-green-500",
  published: "bg-blue-500",
};

export default function DocumentPage() {
  const params = useParams();
  const router = useRouter();
  const { t } = useTranslation();
  const documentId = params.documentId as Id<"documents">;
  const online = useOnlineStatus();

  const document = useQuery(api.documents.getById, { id: documentId });
  const updateDocument = useMutation(api.documents.update);
  const archiveDocument = useMutation(api.documents.archive);
  const createVersion = useMutation(api.versions.create);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const titleRef = useRef<HTMLInputElement>(null);

  const statusLabels: Record<string, string> = {
    draft: t("editor.status.draft"),
    polishing: t("editor.status.polishing"),
    finished: t("editor.status.finished"),
    published: t("editor.status.published"),
  };

  useEffect(() => {
    if (document) {
      setTitle(document.title);
      setContent(document.content || "");
    }
  }, [document]);

  const debouncedSave = useDebouncedCallback(
    async (newTitle: string, newContent: string) => {
      setIsSaving(true);
      await updateDocument({
        id: documentId,
        title: newTitle,
        content: newContent,
      });
      setIsSaving(false);
    },
    1000
  );

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    debouncedSave(newTitle, content);
  };

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    debouncedSave(title, newContent);
  };

  const handleStatusChange = async (
    status: "draft" | "polishing" | "finished" | "published"
  ) => {
    await updateDocument({ id: documentId, status });
  };

  const handleArchive = async () => {
    await archiveDocument({ id: documentId });
    router.push("/documents");
  };

  if (document === undefined) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <Skeleton className="h-12 w-3/4 mb-8" />
        <Skeleton className="h-[500px] w-full" />
      </div>
    );
  }

  if (document === null) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold">{t("editor.notFound")}</h2>
          <p className="text-muted-foreground mt-2">
            {t("editor.notFoundDescription")}
          </p>
          <Button className="mt-4" onClick={() => router.push("/documents")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("editor.backToDocuments")}
          </Button>
        </div>
      </div>
    );
  }

  const StatusIcon = statusIcons[document.status];

  return (
    <div className="mx-auto max-w-3xl p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <Button variant="ghost" onClick={() => router.push("/documents")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("common.back")}
        </Button>
        <div className="flex items-center gap-2">
          {/* Online Status */}
          {!online && (
            <Badge variant="outline" className="gap-1 text-yellow-600">
              <WifiOff className="h-3 w-3" />
              离线
            </Badge>
          )}
          {isSaving && (
            <span className="text-xs text-muted-foreground">{t("common.saving")}</span>
          )}
          {/* Manual Save Version */}
          <Button
            variant="outline"
            size="sm"
            className="gap-2 active:scale-95 transition-transform"
            onClick={async () => {
              if (content) {
                try {
                  await createVersion({
                    documentId,
                    content,
                    title,
                  });
                  toast.success("版本已保存", {
                    description: "您可以在版本历史中查看和恢复此版本",
                  });
                } catch (error) {
                  toast.error("保存失败", {
                    description: "请稍后重试",
                  });
                }
              }
            }}
          >
            <Save className="h-4 w-4" />
            保存版本
          </Button>
          <VersionHistory documentId={documentId} />
          <ExportDialog title={title} content={content} />
          <WechatPublishDialog title={title} content={content} />
          <AIAssistant />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Badge
                  variant="secondary"
                  className={cn(statusColors[document.status], "text-white")}
                >
                  <StatusIcon className="h-3 w-3 mr-1" />
                  {statusLabels[document.status]}
                </Badge>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(Object.keys(statusIcons) as Array<keyof typeof statusIcons>).map(
                (status) => {
                  const Icon = statusIcons[status];
                  return (
                    <DropdownMenuItem
                      key={status}
                      onClick={() => handleStatusChange(status)}
                      className="gap-2"
                    >
                      <Icon className="h-4 w-4" />
                      {statusLabels[status]}
                      {document.status === status && (
                        <Check className="h-4 w-4 ml-auto" />
                      )}
                    </DropdownMenuItem>
                  );
                }
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleArchive} className="text-destructive">
                <Archive className="h-4 w-4 mr-2" />
                {t("documents.archive")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Title */}
      <Input
        ref={titleRef}
        value={title}
        onChange={handleTitleChange}
        placeholder={t("editor.untitled")}
        className="border-none text-4xl font-bold h-auto py-2 px-0 focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/50"
      />

      {/* Meta Info */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2 mb-8">
        <span>{t("editor.created")} {new Date(document.createdAt).toLocaleDateString()}</span>
        <span>{t("editor.updated")} {new Date(document.updatedAt).toLocaleDateString()}</span>
      </div>

      {/* Editor */}
      <TiptapEditor content={content} onChange={handleContentChange} />
    </div>
  );
}
