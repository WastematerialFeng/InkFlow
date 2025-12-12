"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, PenLine, MoreHorizontal, Archive, List, LayoutGrid } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useTranslation } from "@/i18n/client";

const statusColors = {
  draft: "bg-zinc-500",
  polishing: "bg-yellow-500",
  finished: "bg-green-500",
  published: "bg-blue-500",
};

export default function DocumentsPage() {
  const router = useRouter();
  const documents = useQuery(api.documents.list, {});
  const createDocument = useMutation(api.documents.create);
  const archiveDocument = useMutation(api.documents.archive);
  const { t } = useTranslation();

  const handleCreateDocument = async () => {
    const id = await createDocument({ title: t("editor.untitled") });
    router.push(`/documents/${id}`);
  };

  const statusLabels: Record<string, string> = {
    draft: t("documents.draft"),
    polishing: t("documents.polishing"),
    finished: t("documents.finished"),
    published: t("documents.published"),
  };

  const DocumentList = ({ docs }: { docs: typeof documents }) => {
    if (docs === undefined) {
      return (
        <div className="space-y-2">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      );
    }

    if (docs.length === 0) {
      return (
        <div className="text-center py-12">
          <PenLine className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-medium mb-2">{t("documents.noDocuments")}</h3>
          <p className="text-muted-foreground text-sm">
            {t("documents.createToStart")}
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {docs.map((doc) => (
          <div
            key={doc._id}
            className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors group"
          >
            <div
              className="flex items-center gap-3 flex-1"
              onClick={() => router.push(`/documents/${doc._id}`)}
            >
              <PenLine className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">{doc.title}</p>
                <p className="text-xs text-muted-foreground">
                  {t("documents.updated")} {new Date(doc.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant="secondary"
                className={`${statusColors[doc.status]} text-white`}
              >
                {statusLabels[doc.status]}
              </Badge>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => archiveDocument({ id: doc._id })}
                    className="text-destructive"
                  >
                    <Archive className="h-4 w-4 mr-2" />
                    {t("documents.archive")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const filterByStatus = (status?: string) => {
    if (!documents) return undefined;
    if (!status || status === "all") return documents;
    return documents.filter((d) => d.status === status);
  };

  return (
    <div className="container mx-auto max-w-4xl p-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">{t("documents.title")}</h1>
            <p className="text-muted-foreground mt-1">
              {t("documents.manage")}
            </p>
          </div>
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <Button variant="secondary" size="sm" className="h-8 px-3">
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-3"
              onClick={() => router.push("/documents/kanban")}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <Button onClick={handleCreateDocument} className="gap-2">
          <Plus className="h-4 w-4" />
          {t("documents.newDocument")}
        </Button>
      </div>

      <Tabs defaultValue="all">
        <TabsList className="mb-4">
          <TabsTrigger value="all">{t("documents.all")}</TabsTrigger>
          <TabsTrigger value="draft">{t("documents.draft")}</TabsTrigger>
          <TabsTrigger value="polishing">{t("documents.polishing")}</TabsTrigger>
          <TabsTrigger value="finished">{t("documents.finished")}</TabsTrigger>
          <TabsTrigger value="published">{t("documents.published")}</TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <DocumentList docs={filterByStatus()} />
        </TabsContent>
        <TabsContent value="draft">
          <DocumentList docs={filterByStatus("draft")} />
        </TabsContent>
        <TabsContent value="polishing">
          <DocumentList docs={filterByStatus("polishing")} />
        </TabsContent>
        <TabsContent value="finished">
          <DocumentList docs={filterByStatus("finished")} />
        </TabsContent>
        <TabsContent value="published">
          <DocumentList docs={filterByStatus("published")} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
