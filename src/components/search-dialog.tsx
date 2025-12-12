"use client";

import { useState, useEffect, useCallback } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/i18n/client";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, FileText, Clock, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  const documents = useQuery(api.documents.list, {});

  const filteredDocs = documents?.filter((doc) =>
    doc.title.toLowerCase().includes(query.toLowerCase())
  ) || [];

  const handleSelect = useCallback((docId: string) => {
    router.push(`/documents/${docId}`);
    onOpenChange(false);
    setQuery("");
  }, [router, onOpenChange]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < filteredDocs.length - 1 ? prev + 1 : prev
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
      } else if (e.key === "Enter" && filteredDocs[selectedIndex]) {
        e.preventDefault();
        handleSelect(filteredDocs[selectedIndex]._id);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, filteredDocs, selectedIndex, handleSelect]);

  // Global keyboard shortcut
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onOpenChange(true);
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [onOpenChange]);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return "今天";
    if (days === 1) return "昨天";
    if (days < 7) return `${days} 天前`;
    return date.toLocaleDateString();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl p-0 gap-0 overflow-hidden">
        <VisuallyHidden>
          <DialogTitle>搜索文档</DialogTitle>
        </VisuallyHidden>
        <div className="flex items-center border-b px-4">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <Input
            placeholder={t("search.placeholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 h-14 text-base"
            autoFocus
          />
          <kbd className="pointer-events-none hidden h-6 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-xs font-medium opacity-100 sm:flex">
            ESC
          </kbd>
        </div>

        <ScrollArea className="max-h-[400px]">
          {query === "" ? (
            <div className="p-4">
              <p className="text-xs font-medium text-muted-foreground mb-3 px-2">
                最近文档
              </p>
              {documents?.slice(0, 5).map((doc, index) => (
                <button
                  key={doc._id}
                  className={cn(
                    "w-full flex items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors",
                    "hover:bg-muted active:scale-[0.98] transition-transform",
                    selectedIndex === index && "bg-muted"
                  )}
                  onClick={() => handleSelect(doc._id)}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{doc.title}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatDate(doc.updatedAt)}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
                </button>
              ))}
            </div>
          ) : filteredDocs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Search className="h-12 w-12 mb-4 opacity-50" />
              <p className="text-sm">未找到匹配的文档</p>
              <p className="text-xs mt-1">尝试其他关键词</p>
            </div>
          ) : (
            <div className="p-4">
              <p className="text-xs font-medium text-muted-foreground mb-3 px-2">
                搜索结果 ({filteredDocs.length})
              </p>
              {filteredDocs.map((doc, index) => (
                <button
                  key={doc._id}
                  className={cn(
                    "w-full flex items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors",
                    "hover:bg-muted active:scale-[0.98] transition-transform",
                    selectedIndex === index && "bg-muted"
                  )}
                  onClick={() => handleSelect(doc._id)}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{doc.title}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatDate(doc.updatedAt)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>

        <div className="flex items-center justify-between border-t px-4 py-2 text-xs text-muted-foreground bg-muted/50">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="rounded border px-1.5 py-0.5 bg-background">↑</kbd>
              <kbd className="rounded border px-1.5 py-0.5 bg-background">↓</kbd>
              导航
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border px-1.5 py-0.5 bg-background">Enter</kbd>
              打开
            </span>
          </div>
          <span className="flex items-center gap-1">
            <kbd className="rounded border px-1.5 py-0.5 bg-background">Ctrl</kbd>
            <kbd className="rounded border px-1.5 py-0.5 bg-background">K</kbd>
            打开搜索
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
