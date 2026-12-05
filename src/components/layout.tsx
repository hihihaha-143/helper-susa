import * as React from "react";
import { Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ScrollManager } from "@/components/scroll-manager";
import { Toaster } from "@/components/ui/sonner";

function PageFallback() {
  const { t } = useTranslation();

  return (
    <div
      className="container-page flex min-h-[58vh] items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-4">
        <span className="relative flex size-8 items-center justify-center">
          <span className="absolute size-8 animate-ping rounded-full bg-fig/10 motion-reduce:animate-none" />
          <span className="size-2 rounded-full bg-fig-soft" />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          {t("common.loading")}
        </span>
      </div>
    </div>
  );
}

export function RootLayout() {
  const { t, i18n } = useTranslation();

  React.useEffect(() => {
    document.documentElement.lang = i18n.language.startsWith("en")
      ? "en"
      : "ru";
  }, [i18n.language]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-card-hover transition-transform focus:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {t("common.skip")}
      </a>
      <ScrollManager />
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <React.Suspense fallback={<PageFallback />}>
          <Outlet />
        </React.Suspense>
      </main>
      <Footer />
      <Toaster />
    </div>
  );
}
