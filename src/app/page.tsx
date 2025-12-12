"use client";

import { useConvexAuth } from "convex/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/spinner";
import { PenLine, ArrowRight, Sparkles, Zap } from "lucide-react";
import { useTranslation } from "@/i18n/client";
import { LanguageSwitcher } from "@/components/language-switcher";

export default function Home() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-zinc-950">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <PenLine className="h-6 w-6" />
            <span className="text-xl font-bold">InkFlow</span>
          </div>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <Button variant="ghost" onClick={() => router.push("/sign-in")}>
              {t("landing.signIn")}
            </Button>
            <Button onClick={() => router.push("/sign-up")}>
              {t("landing.getStarted")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl">
            {t("landing.title")}
            <br />
            <span className="bg-gradient-to-r from-zinc-600 to-zinc-900 bg-clip-text text-transparent dark:from-zinc-400 dark:to-white">
              {t("landing.titleHighlight")}
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            {t("landing.description")}
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Button size="lg" onClick={() => router.push("/sign-up")}>
              {t("landing.startWriting")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline">
              {t("landing.learnMore")}
            </Button>
          </div>
        </section>

        {/* Features */}
        <section className="border-t bg-zinc-50 dark:bg-zinc-900/50">
          <div className="container mx-auto px-4 py-24">
            <h2 className="text-center text-3xl font-bold">
              {t("landing.features.title")}
            </h2>
            <div className="mt-16 grid gap-8 md:grid-cols-3">
              <div className="rounded-xl border bg-white p-6 dark:bg-zinc-900">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
                  <PenLine className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-xl font-semibold">
                  {t("landing.features.editor.title")}
                </h3>
                <p className="mt-2 text-muted-foreground">
                  {t("landing.features.editor.description")}
                </p>
              </div>
              <div className="rounded-xl border bg-white p-6 dark:bg-zinc-900">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-xl font-semibold">
                  {t("landing.features.ai.title")}
                </h3>
                <p className="mt-2 text-muted-foreground">
                  {t("landing.features.ai.description")}
                </p>
              </div>
              <div className="rounded-xl border bg-white p-6 dark:bg-zinc-900">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
                  <Zap className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-xl font-semibold">
                  {t("landing.features.sync.title")}
                </h3>
                <p className="mt-2 text-muted-foreground">
                  {t("landing.features.sync.description")}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t">
        <div className="container mx-auto flex h-16 items-center justify-center px-4 text-sm text-muted-foreground">
          {t("landing.footer")}
        </div>
      </footer>
    </div>
  );
}
