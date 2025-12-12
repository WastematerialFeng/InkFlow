"use client";

import { useConvexAuth } from "convex/react";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/sidebar/sidebar";
import { Spinner } from "@/components/spinner";
import { useSyncUser } from "@/hooks/use-sync-user";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  
  // 同步用户信息到 Convex
  useSyncUser();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    redirect("/sign-in");
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-white dark:bg-zinc-900">
        {children}
      </main>
    </div>
  );
}
