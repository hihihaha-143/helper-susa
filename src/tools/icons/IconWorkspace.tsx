import * as React from "react";
import { Copy, ExternalLink, Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { copyToClipboard, cn } from "@/lib/utils";
import {
  ICONS,
  ICON_CATEGORIES,
  iconSlug,
  type IconCategory,
  type IconEntry,
} from "@/tools/icons/icon-data";

type CategoryFilter = IconCategory | "all";
type IconScope = "curated" | "all";
const PAGE_SIZE = 120;

export function IconWorkspace() {
  const { t } = useTranslation();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<CategoryFilter>("all");
  const [scope, setScope] = React.useState<IconScope>("curated");
  const [allIcons, setAllIcons] = React.useState<IconEntry[] | null>(null);
  const [isLoadingAll, setIsLoadingAll] = React.useState(false);
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);
  const [selectedName, setSelectedName] = React.useState("Search");
  const deferredQuery = React.useDeferredValue(query);
  const previewRef = React.useRef<HTMLDivElement>(null);
  const detailRef = React.useRef<HTMLElement>(null);

  const activeIcons = React.useMemo(
    () => (scope === "all" ? (allIcons ?? []) : ICONS),
    [allIcons, scope],
  );

  const selectIcon = (name: string) => {
    setSelectedName(name);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      window.requestAnimationFrame(() => {
        detailRef.current?.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
      });
    }
  };

  React.useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [category, deferredQuery, scope]);

  const filtered = React.useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();
    return activeIcons.filter((entry) => {
      if (
        scope === "curated" &&
        category !== "all" &&
        entry.category !== category
      ) {
        return false;
      }
      if (!needle) {
        return true;
      }
      return `${entry.name} ${entry.keywords.join(" ")}`
        .toLowerCase()
        .includes(needle);
    });
  }, [activeIcons, category, deferredQuery, scope]);

  const visibleIcons = filtered.slice(0, visibleCount);
  const selected =
    activeIcons.find((entry) => entry.name === selectedName) ??
    activeIcons[0] ??
    ICONS[0]!;
  const SelectedIcon = selected.icon;
  const selectedCategory =
    ICON_CATEGORIES.find((item) => item.id === selected.category) ??
    ICON_CATEGORIES[0]!;

  const changeScope = async (nextScope: IconScope) => {
    if (nextScope === scope) {
      return;
    }

    if (nextScope === "curated") {
      setScope("curated");
      setCategory("all");
      return;
    }

    if (allIcons) {
      setScope("all");
      setCategory("all");
      return;
    }

    setIsLoadingAll(true);
    try {
      const module = await import("@/tools/icons/all-icons-data");
      setAllIcons(module.ALL_ICONS);
      setSelectedName((current) =>
        module.ALL_ICONS.some((entry) => entry.name === current)
          ? current
          : (module.ALL_ICONS[0]?.name ?? current),
      );
      setCategory("all");
      setScope("all");
    } catch {
      toast.error(t("icons.loadFailed"));
    } finally {
      setIsLoadingAll(false);
    }
  };

  const copyText = async (text: string, label: string) => {
    const copied = await copyToClipboard(text);
    if (copied) {
      toast.success(`${t("icons.copied")}: ${label}`);
    } else {
      toast.error(t("icons.copyFailed"));
    }
  };

  const copySvg = async () => {
    const svg = previewRef.current?.querySelector("svg");
    if (!svg) {
      toast.error(t("icons.copyFailed"));
      return;
    }

    const clone = svg.cloneNode(true) as SVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    await copyText(clone.outerHTML, "SVG");
  };

  const copyCardJsx = (entry: IconEntry) => {
    void copyText(`<${entry.name} />`, entry.name);
  };

  return (
    <>
      <section className="container-page py-6 sm:py-8">
        <div className="rounded-2xl border border-border/85 bg-card p-4 shadow-card sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("icons.searchPlaceholder")}
                aria-label={t("icons.searchLabel")}
                className="h-10 pl-9 pr-9 text-[13px]"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={t("icons.clearSearch")}
                  className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <p
              aria-live="polite"
              className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
            >
              {t("icons.results", { count: filtered.length })}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
              {t("icons.scope")}
            </span>
            <div
              role="group"
              aria-label={t("icons.scope")}
              className="inline-flex h-8 items-center gap-0.5 rounded-md bg-muted/50 p-0.5"
            >
              <button
                type="button"
                aria-pressed={scope === "curated"}
                onClick={() => void changeScope("curated")}
                className={cn(
                  "h-7 rounded px-2.5 text-[9px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  scope === "curated"
                    ? "bg-card font-medium text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t("icons.curated")}
              </button>
              <button
                type="button"
                aria-pressed={scope === "all"}
                onClick={() => void changeScope("all")}
                disabled={isLoadingAll}
                className={cn(
                  "h-7 rounded px-2.5 text-[9px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70",
                  scope === "all"
                    ? "bg-card font-medium text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {isLoadingAll ? t("common.loading") : t("icons.allIcons")}
              </button>
            </div>
            {scope === "all" ? (
              <p className="text-[9px] text-muted-foreground">
                {t("icons.allScopeHint")}
              </p>
            ) : null}
          </div>

          {scope === "curated" ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={category === "all"}
                onClick={() => setCategory("all")}
                className={cn(
                  "rounded-full border px-2.5 py-1.5 text-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  category === "all"
                    ? "border-fig/30 bg-fig/[0.06] font-medium text-foreground"
                    : "border-border/80 text-muted-foreground hover:border-fig/25 hover:text-foreground",
                )}
              >
                {t("icons.all")}
              </button>
              {ICON_CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={category === item.id}
                  onClick={() => setCategory(item.id)}
                  className={cn(
                    "rounded-full border px-2.5 py-1.5 text-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                    category === item.id
                      ? "border-fig/30 bg-fig/[0.06] font-medium text-foreground"
                      : "border-border/80 text-muted-foreground hover:border-fig/25 hover:text-foreground",
                  )}
                >
                  {t(item.labelKey)}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="order-2 min-w-0 lg:order-1">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {visibleIcons.map((entry) => {
                  const Icon = entry.icon;
                  const active = selected.name === entry.name;

                  return (
                    <div
                      key={entry.name}
                      className={cn(
                        "group relative overflow-hidden rounded-xl border bg-card shadow-card transition-colors",
                        active
                          ? "border-fig/35 bg-fig/[0.04]"
                          : "border-border/80 hover:border-fig/25",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => selectIcon(entry.name)}
                        aria-pressed={active}
                        aria-label={`${entry.name}`}
                        className="flex w-full flex-col items-center gap-3 px-2 py-5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                      >
                        <Icon
                          className="size-6 text-foreground"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span className="w-full truncate font-mono text-[9px] text-muted-foreground">
                          {entry.name}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => copyCardJsx(entry)}
                        aria-label={t("icons.copyJsxFor", { name: entry.name })}
                        title={t("icons.copyJsx")}
                        className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-md bg-card/90 text-muted-foreground opacity-100 shadow-sm transition-[opacity,background-color,color] hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                      >
                        <Copy className="size-3" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card px-6 py-20 text-center">
                <Search
                  className="size-7 text-muted-foreground"
                  aria-hidden="true"
                />
                <p className="mt-4 text-[15px] font-medium">
                  {t("icons.noResults")}
                </p>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  {t("icons.noResultsHint")}
                </p>
              </div>
            )}

            {visibleCount < filtered.length ? (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((current) => current + PAGE_SIZE)
                  }
                  className="inline-flex h-9 items-center rounded-lg border border-border/80 bg-card px-4 text-[10px] font-medium transition-colors hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {t("icons.showMore")}
                </button>
              </div>
            ) : null}
          </div>

          <aside
            ref={detailRef}
            className="order-1 min-w-0 scroll-mt-20 lg:order-2"
          >
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card lg:sticky lg:top-[84px]">
              <div className="border-b border-border/70 px-4 py-3.5">
                <h2 className="text-[13px] font-medium tracking-tight">
                  {t("icons.selected")}
                </h2>
              </div>

              <div className="p-4">
                <div
                  ref={previewRef}
                  className="grid min-h-[140px] place-items-center rounded-xl border border-border/70 bg-muted/30"
                >
                  <SelectedIcon
                    className="size-14 text-foreground"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </div>

                <div
                  className="mt-4 flex items-start justify-between gap-2"
                  aria-live="polite"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[13px] font-medium">
                      {selected.name}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {scope === "all"
                        ? t("icons.allIcons")
                        : t(selectedCategory.labelKey)}
                    </p>
                  </div>
                  <span className="rounded-full border border-border/80 px-2 py-0.5 font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
                    Lucide
                  </span>
                </div>

                <div className="mt-4 grid gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(`<${selected.name} />`, selected.name)
                    }
                    className="flex h-9 items-center justify-between gap-2 rounded-md border border-border/80 px-2.5 text-[10px] font-medium transition-colors hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span>{t("icons.copyJsx")}</span>
                    <code className="truncate font-mono text-[9px] text-muted-foreground">
                      {`<${selected.name} />`}
                    </code>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(
                        `import { ${selected.name} } from "lucide-react";`,
                        selected.name,
                      )
                    }
                    className="flex h-9 items-center justify-between gap-2 rounded-md border border-border/80 px-2.5 text-[10px] font-medium transition-colors hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span>{t("icons.copyImport")}</span>
                    <code className="truncate font-mono text-[9px] text-muted-foreground">
                      import
                    </code>
                  </button>
                  <button
                    type="button"
                    onClick={() => void copySvg()}
                    className="flex h-9 items-center justify-between gap-2 rounded-md border border-border/80 px-2.5 text-[10px] font-medium transition-colors hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span>{t("icons.copySvg")}</span>
                    <Copy
                      className="size-3 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="mt-4 rounded-lg border border-border/70 bg-background/50 p-3">
                  <p className="font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
                    {t("icons.usage")}
                  </p>
                  <pre className="mt-2 overflow-x-auto font-mono text-[10px] leading-5 text-foreground">
                    <code>{`<${selected.name} className="size-5" />`}</code>
                  </pre>
                </div>

                <a
                  href={`https://lucide.dev/icons/${iconSlug(selected.name)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  {t("icons.openInLucide")}
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
                <p className="mt-3 border-t border-border/60 pt-3 font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
                  {t("icons.license")}
                </p>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("icons.results", { count: filtered.length })}
          </p>
          <p>
            {t("home.suggestTitle")}{" "}
            <Link
              to="/suggest"
              className="link-underline font-medium text-foreground"
            >
              {t("home.suggestCta")}
            </Link>
          </p>
        </div>
      </section>

      <section className="container-page pb-16 sm:pb-24">
        <div className="grid gap-10 border-t border-border/60 pt-12 lg:grid-cols-[200px_1fr] lg:gap-16">
          <div>
            <p className="eyebrow">{t("icons.tipsEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Lucide
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("icons.tipsTitle")}
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {(
                [
                  ["01", "tip1Title", "tip1Text"],
                  ["02", "tip2Title", "tip2Text"],
                  ["03", "tip3Title", "tip3Text"],
                ] as const
              ).map(([number, titleKey, textKey]) => (
                <div
                  key={number}
                  className="rounded-2xl border border-border/80 bg-card p-5 shadow-card"
                >
                  <span className="font-mono text-[9px] tracking-widest text-muted-foreground">
                    {number}
                  </span>
                  <h3 className="mt-3 text-[15px] font-medium tracking-tight">
                    {t(`icons.${titleKey}`)}
                  </h3>
                  <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                    {t(`icons.${textKey}`)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
