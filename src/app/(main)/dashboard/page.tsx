"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, FileText, Lightbulb, PenLine } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/i18n/client";

const statusColors = {
  draft: "bg-zinc-500",
  polishing: "bg-yellow-500",
  finished: "bg-green-500",
  published: "bg-blue-500",
};

export default function DashboardPage() {
  const { user } = useUser();
  const router = useRouter();
  const documents = useQuery(api.documents.list, {});
  const createDocument = useMutation(api.documents.create);
  const { t } = useTranslation();

  const handleCreateDocument = async () => {
    const id = await createDocument({ title: t("editor.untitled") });
    router.push(`/documents/${id}`);
  };

  const stats = documents
    ? {
        total: documents.length,
        draft: documents.filter((d) => d.status === "draft").length,
        polishing: documents.filter((d) => d.status === "polishing").length,
        finished: documents.filter((d) => d.status === "finished").length,
        published: documents.filter((d) => d.status === "published").length,
      }
    : null;

  const statusLabels: Record<string, string> = {
    draft: t("documents.draft"),
    polishing: t("documents.polishing"),
    finished: t("documents.finished"),
    published: t("documents.published"),
  };

  return (
    <div className="container mx-auto max-w-6xl p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          {t("dashboard.welcome", { name: user?.firstName || "Writer" })}
        </h1>
        <p className="text-muted-foreground mt-1">
          {t("dashboard.overview")}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="mb-8 flex gap-4">
        <Button 
          onClick={handleCreateDocument} 
          className="gap-2 active:scale-95 transition-transform"
        >
          <Plus className="h-4 w-4" />
          {t("dashboard.newDocument")}
        </Button>
        <Button 
          variant="outline" 
          className="gap-2 active:scale-95 transition-transform"
          onClick={() => router.push("/ideas")}
        >
          <Lightbulb className="h-4 w-4" />
          {t("dashboard.quickNote")}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        {stats === null ? (
          <>
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </>
        ) : (
          <>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>{t("dashboard.stats.total")}</CardDescription>
                <CardTitle className="text-3xl">{stats.total}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>{t("dashboard.stats.drafts")}</CardDescription>
                <CardTitle className="text-3xl text-zinc-500">{stats.draft}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>{t("dashboard.stats.polishing")}</CardDescription>
                <CardTitle className="text-3xl text-yellow-500">{stats.polishing}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>{t("dashboard.stats.published")}</CardDescription>
                <CardTitle className="text-3xl text-blue-500">{stats.published}</CardTitle>
              </CardHeader>
            </Card>
          </>
        )}
      </div>

      {/* Recent Documents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {t("dashboard.recentDocuments")}
          </CardTitle>
          <CardDescription>{t("dashboard.latestWork")}</CardDescription>
        </CardHeader>
        <CardContent>
          {documents === undefined ? (
            <div className="space-y-4">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-12">
              <PenLine className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-medium mb-2">{t("dashboard.noDocumentsYet")}</h3>
              <p className="text-muted-foreground text-sm mb-4">
                {t("dashboard.startWriting")}
              </p>
              <Button onClick={handleCreateDocument}>
                <Plus className="h-4 w-4 mr-2" />
                {t("dashboard.createDocument")}
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {documents.slice(0, 10).map((doc) => (
                <div
                  key={doc._id}
                  className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => router.push(`/documents/${doc._id}`)}
                >
                  <div className="flex items-center gap-3">
                    <PenLine className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{doc.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {t("dashboard.updated")} {new Date(doc.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="secondary"
                    className={`${statusColors[doc.status]} text-white`}
                  >
                    {statusLabels[doc.status]}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
