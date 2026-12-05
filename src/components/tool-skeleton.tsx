import { useTranslation } from "react-i18next";

export function ToolWorkspaceSkeleton() {
  const { t } = useTranslation();

  return (
    <section
      className="container-page py-6 sm:py-8"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div
        aria-hidden="true"
        className="grid animate-pulse grid-cols-1 gap-4 motion-reduce:animate-none lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-5"
      >
        <div className="min-h-[480px] overflow-hidden rounded-2xl border border-border/80 bg-card shadow-card">
          <div className="space-y-3 border-b border-border/70 px-5 py-4">
            <div className="h-2.5 w-32 rounded-full bg-muted-foreground/15" />
            <div className="h-2 w-20 rounded-full bg-muted-foreground/10" />
          </div>
          <div className="m-6 h-80 rounded-xl bg-muted/50" />
        </div>
        <div className="min-h-[560px] rounded-2xl border border-border/80 bg-card p-5 shadow-card">
          <div className="h-3 w-24 rounded-full bg-muted-foreground/20" />
          <div className="mt-6 space-y-3">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="h-12 rounded-lg border border-border/60 bg-muted/40"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
