"use client";

import { cn } from "@/lib/utils";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { UserButton, useUser } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Lightbulb,
  Calendar,
  Settings,
  Trash2,
  Plus,
  Search,
  Moon,
  Sun,
  ChevronLeft,
  PenLine,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTranslation } from "@/i18n/client";
import { SearchDialog } from "@/components/search-dialog";

const navItems = [
  { icon: LayoutDashboard, labelKey: "sidebar.dashboard", href: "/dashboard" },
  { icon: FileText, labelKey: "sidebar.documents", href: "/documents" },
  { icon: Lightbulb, labelKey: "sidebar.ideas", href: "/ideas" },
  { icon: Calendar, labelKey: "sidebar.calendar", href: "/calendar" },
  { icon: Settings, labelKey: "sidebar.settings", href: "/settings" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useUser();
  const { theme, setTheme } = useTheme();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { t } = useTranslation();

  const documents = useQuery(api.documents.list, {});
  const createDocument = useMutation(api.documents.create);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCreateDocument = async () => {
    const id = await createDocument({ title: t("editor.untitled") });
    router.push(`/documents/${id}`);
  };

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "group/sidebar relative flex h-full flex-col border-r bg-zinc-50/50 dark:bg-zinc-950/50 transition-all duration-300",
          isCollapsed ? "w-16" : "w-64"
        )}
      >
        {/* User Info */}
        <div className="flex items-center gap-3 p-4">
          <UserButton afterSignOutUrl="/" />
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium">
                {user?.fullName || user?.username || "User"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.emailAddresses[0]?.emailAddress}
              </p>
            </div>
          )}
        </div>

        <Separator />

        {/* Quick Actions */}
        <div className="p-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-2",
                  isCollapsed && "justify-center px-2"
                )}
                onClick={handleCreateDocument}
              >
                <Plus className="h-4 w-4" />
                {!isCollapsed && t("sidebar.newDocument")}
              </Button>
            </TooltipTrigger>
            {isCollapsed && <TooltipContent side="right">{t("sidebar.newDocument")}</TooltipContent>}
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-2 active:scale-95 transition-transform",
                  isCollapsed && "justify-center px-2"
                )}
                onClick={() => setSearchOpen(true)}
              >
                <Search className="h-4 w-4" />
                {!isCollapsed && (
                  <>
                    <span className="flex-1 text-left">{t("sidebar.search")}</span>
                    <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
                      ⌘K
                    </kbd>
                  </>
                )}
              </Button>
            </TooltipTrigger>
            {isCollapsed && <TooltipContent side="right">{t("sidebar.search")}</TooltipContent>}
          </Tooltip>
          <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
        </div>

        <Separator />

        {/* Navigation */}
        <ScrollArea className="flex-1">
          <div className="space-y-1 p-2">
            {navItems.map((item) => (
              <Tooltip key={item.href}>
                <TooltipTrigger asChild>
                  <Button
                    variant={pathname === item.href ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start gap-2",
                      isCollapsed && "justify-center px-2"
                    )}
                    onClick={() => router.push(item.href)}
                  >
                    <item.icon className="h-4 w-4" />
                    {!isCollapsed && t(item.labelKey)}
                  </Button>
                </TooltipTrigger>
                {isCollapsed && (
                  <TooltipContent side="right">{t(item.labelKey)}</TooltipContent>
                )}
              </Tooltip>
            ))}
          </div>

          {/* Documents List */}
          {!isCollapsed && (
            <div className="mt-4 px-2">
              <p className="mb-2 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {t("sidebar.recentDocuments")}
              </p>
              {documents === undefined ? (
                <div className="space-y-2">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ) : documents.length === 0 ? (
                <p className="px-2 text-xs text-muted-foreground">
                  {t("sidebar.noDocuments")}
                </p>
              ) : (
                <div className="space-y-1">
                  {documents.slice(0, 5).map((doc) => (
                    <Button
                      key={doc._id}
                      variant="ghost"
                      className="w-full justify-start gap-2 h-8 text-sm"
                      onClick={() => router.push(`/documents/${doc._id}`)}
                    >
                      <PenLine className="h-3 w-3 shrink-0" />
                      <span className="truncate">{doc.title}</span>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        <Separator />

        {/* Bottom Section */}
        <div className="p-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-2 text-muted-foreground",
                  isCollapsed && "justify-center px-2"
                )}
                onClick={() => router.push("/trash")}
              >
                <Trash2 className="h-4 w-4" />
                {!isCollapsed && t("sidebar.trash")}
              </Button>
            </TooltipTrigger>
            {isCollapsed && <TooltipContent side="right">{t("sidebar.trash")}</TooltipContent>}
          </Tooltip>

          {/* Theme Toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-2",
                  isCollapsed && "justify-center px-2"
                )}
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                {mounted && (
                  <>
                    {theme === "dark" ? (
                      <Sun className="h-4 w-4" />
                    ) : (
                      <Moon className="h-4 w-4" />
                    )}
                    {!isCollapsed && (theme === "dark" ? t("sidebar.lightMode") : t("sidebar.darkMode"))}
                  </>
                )}
              </Button>
            </TooltipTrigger>
            {isCollapsed && (
              <TooltipContent side="right">
                {theme === "dark" ? t("sidebar.lightMode") : t("sidebar.darkMode")}
              </TooltipContent>
            )}
          </Tooltip>
        </div>

        {/* Collapse Button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute -right-3 top-6 h-6 w-6 rounded-full border bg-background shadow-md opacity-0 group-hover/sidebar:opacity-100 transition-opacity"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <ChevronLeft
            className={cn(
              "h-4 w-4 transition-transform",
              isCollapsed && "rotate-180"
            )}
          />
        </Button>
      </aside>
    </TooltipProvider>
  );
}
