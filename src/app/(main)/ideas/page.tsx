"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useTranslation } from "@/i18n/client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { 
  Lightbulb, 
  Hash, 
  Image as ImageIcon, 
  Type, 
  List, 
  ListOrdered, 
  AtSign,
  Send,
  Trash2,
  MoreHorizontal,
  Clock
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function IdeasPage() {
  const { t } = useTranslation();
  const [content, setContent] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const assets = useQuery(api.assets.list, {});
  const createAsset = useMutation(api.assets.create);
  const deleteAsset = useMutation(api.assets.remove);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [content]);

  const handleSubmit = async () => {
    if (!content.trim()) return;
    
    setIsSubmitting(true);
    try {
      // Extract tags from content (words starting with #)
      const tags = content.match(/#[\w\u4e00-\u9fa5]+/g)?.map(tag => tag.slice(1)) || [];
      
      await createAsset({
        type: "text",
        content: content.trim(),
        tags,
      });
      setContent("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "刚刚";
    if (minutes < 60) return `${minutes} 分钟前`;
    if (hours < 24) return `${hours} 小时前`;
    if (days < 7) return `${days} 天前`;
    return date.toLocaleDateString();
  };

  const insertTag = () => {
    setContent(content + " #");
    textareaRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-zinc-50/80 dark:bg-zinc-950/80 backdrop-blur-sm border-b">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold">{t("ideas.title")}</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Flomo-style Input Card */}
        <div
          className={cn(
            "bg-white dark:bg-zinc-900 rounded-xl shadow-sm border transition-all duration-200",
            isFocused && "ring-2 ring-primary/20 border-primary/50"
          )}
        >
          <div className="p-4">
            <Textarea
              ref={textareaRef}
              placeholder="现在的想法是..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              className="border-0 p-0 resize-none focus-visible:ring-0 min-h-[80px] text-base placeholder:text-muted-foreground/50"
              rows={3}
            />
          </div>
          
          {/* Toolbar */}
          <div className="flex items-center justify-between px-4 py-3 border-t bg-zinc-50/50 dark:bg-zinc-800/50 rounded-b-xl">
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground active:scale-95 transition-all"
                onClick={insertTag}
              >
                <Hash className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground active:scale-95 transition-all"
              >
                <ImageIcon className="h-4 w-4" />
              </Button>
              <div className="h-4 w-px bg-border mx-1" />
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground active:scale-95 transition-all"
              >
                <Type className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground active:scale-95 transition-all"
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground active:scale-95 transition-all"
              >
                <ListOrdered className="h-4 w-4" />
              </Button>
              <div className="h-4 w-px bg-border mx-1" />
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground active:scale-95 transition-all"
              >
                <AtSign className="h-4 w-4" />
              </Button>
            </div>
            
            <Button
              size="icon"
              className={cn(
                "h-8 w-8 rounded-full transition-all active:scale-95",
                content.trim() 
                  ? "bg-primary hover:bg-primary/90" 
                  : "bg-muted text-muted-foreground"
              )}
              disabled={!content.trim() || isSubmitting}
              onClick={handleSubmit}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Shortcut Hint */}
        <p className="text-xs text-muted-foreground text-center mt-3">
          按 <kbd className="px-1.5 py-0.5 rounded bg-muted text-xs">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 rounded bg-muted text-xs">Enter</kbd> 快速保存
        </p>

        {/* Ideas List */}
        <div className="mt-8 space-y-4">
          {assets === undefined ? (
            <div className="space-y-4">
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-32 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
            </div>
          ) : assets.length === 0 ? (
            <div className="text-center py-12">
              <Lightbulb className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">{t("ideas.noIdeas")}</p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                {t("ideas.startCollecting")}
              </p>
            </div>
          ) : (
            assets.map((idea) => (
              <div
                key={idea._id}
                className="group bg-white dark:bg-zinc-900 rounded-xl p-4 shadow-sm border hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm whitespace-pre-wrap break-words">
                      {idea.content.split(/(#[\w\u4e00-\u9fa5]+)/g).map((part, i) =>
                        part.startsWith("#") ? (
                          <span
                            key={i}
                            className="text-primary hover:underline cursor-pointer"
                          >
                            {part}
                          </span>
                        ) : (
                          part
                        )
                      )}
                    </p>
                    {idea.note && (
                      <p className="text-xs text-muted-foreground mt-2 italic">
                        {idea.note}
                      </p>
                    )}
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity active:scale-95"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => deleteAsset({ id: idea._id })}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        删除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {formatDate(idea.createdAt)}
                  {idea.tags && idea.tags.length > 0 && (
                    <>
                      <span className="mx-1">·</span>
                      {idea.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-primary/80 hover:text-primary cursor-pointer"
                        >
                          #{tag}
                        </span>
                      ))}
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
