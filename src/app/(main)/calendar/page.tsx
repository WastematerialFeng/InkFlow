"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useTranslation } from "@/i18n/client";
import { useRouter } from "next/navigation";
import { Calendar as CalendarIcon, PenLine } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function CalendarPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const documents = useQuery(api.documents.list, {});
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const startingDayOfWeek = firstDayOfMonth.getDay();
  const daysInMonth = lastDayOfMonth.getDate();

  const monthNames = [
    "一月", "二月", "三月", "四月", "五月", "六月",
    "七月", "八月", "九月", "十月", "十一月", "十二月"
  ];

  const weekDays = ["日", "一", "二", "三", "四", "五", "六"];

  const getDocumentsForDate = (day: number) => {
    if (!documents) return [];
    const date = new Date(year, month, day);
    const startOfDay = date.setHours(0, 0, 0, 0);
    const endOfDay = date.setHours(23, 59, 59, 999);
    
    return documents.filter((doc) => {
      const docDate = new Date(doc.updatedAt);
      return docDate.getTime() >= startOfDay && docDate.getTime() <= endOfDay;
    });
  };

  const getActivityLevel = (count: number): string => {
    if (count === 0) return "bg-muted";
    if (count === 1) return "bg-green-200 dark:bg-green-900";
    if (count === 2) return "bg-green-300 dark:bg-green-800";
    if (count === 3) return "bg-green-400 dark:bg-green-700";
    return "bg-green-500 dark:bg-green-600";
  };

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const calendarDays = [];
  
  // Empty cells for days before the first day of the month
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null);
  }
  
  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  if (documents === undefined) {
    return (
      <div className="container mx-auto max-w-4xl p-8">
        <Skeleton className="h-12 w-64 mb-8" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="container mx-auto max-w-4xl p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <CalendarIcon className="h-8 w-8" />
            {t("calendar.title")}
          </h1>
          <p className="text-muted-foreground mt-1">{t("calendar.description")}</p>
        </div>

        {/* Calendar Navigation */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={previousMonth}>
              ← 上月
            </Button>
            <Button variant="outline" size="sm" onClick={goToToday}>
              今天
            </Button>
            <Button variant="outline" size="sm" onClick={nextMonth}>
              下月 →
            </Button>
          </div>
          <h2 className="text-xl font-semibold">
            {year}年 {monthNames[month]}
          </h2>
        </div>

        {/* Calendar Grid */}
        <div className="border rounded-lg overflow-hidden">
          {/* Week days header */}
          <div className="grid grid-cols-7 bg-muted">
            {weekDays.map((day) => (
              <div
                key={day}
                className="p-3 text-center text-sm font-medium border-b"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day, index) => {
              const docsForDay = day ? getDocumentsForDate(day) : [];
              const isToday =
                day &&
                new Date().getDate() === day &&
                new Date().getMonth() === month &&
                new Date().getFullYear() === year;

              return (
                <div
                  key={index}
                  className={`min-h-[100px] p-2 border-b border-r ${
                    day ? "bg-white dark:bg-zinc-900" : "bg-muted/30"
                  }`}
                >
                  {day && (
                    <>
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-sm ${
                            isToday
                              ? "bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center"
                              : ""
                          }`}
                        >
                          {day}
                        </span>
                        {docsForDay.length > 0 && (
                          <Tooltip>
                            <TooltipTrigger>
                              <span
                                className={`w-3 h-3 rounded-full ${getActivityLevel(
                                  docsForDay.length
                                )}`}
                              />
                            </TooltipTrigger>
                            <TooltipContent>
                              {docsForDay.length} 篇文档更新
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                      <div className="space-y-1">
                        {docsForDay.slice(0, 3).map((doc) => (
                          <Tooltip key={doc._id}>
                            <TooltipTrigger asChild>
                              <button
                                className="w-full text-left text-xs p-1 rounded bg-muted hover:bg-muted/80 truncate flex items-center gap-1"
                                onClick={() => router.push(`/documents/${doc._id}`)}
                              >
                                <PenLine className="h-3 w-3 shrink-0" />
                                <span className="truncate">{doc.title}</span>
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>{doc.title}</TooltipContent>
                          </Tooltip>
                        ))}
                        {docsForDay.length > 3 && (
                          <p className="text-xs text-muted-foreground pl-1">
                            +{docsForDay.length - 3} 更多
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Activity Legend */}
        <div className="flex items-center justify-end gap-2 mt-4 text-sm text-muted-foreground">
          <span>活跃度:</span>
          <span className="w-3 h-3 rounded bg-muted" />
          <span>0</span>
          <span className="w-3 h-3 rounded bg-green-200 dark:bg-green-900" />
          <span className="w-3 h-3 rounded bg-green-300 dark:bg-green-800" />
          <span className="w-3 h-3 rounded bg-green-400 dark:bg-green-700" />
          <span className="w-3 h-3 rounded bg-green-500 dark:bg-green-600" />
          <span>4+</span>
        </div>
      </div>
    </TooltipProvider>
  );
}
