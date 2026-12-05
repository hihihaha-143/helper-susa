import * as React from "react";
import { Copy, Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { copyToClipboard, cn } from "@/lib/utils";
import {
  HTML_SYMBOLS,
  SYMBOL_CATEGORIES,
  symbolCodePoint,
  symbolCssEscape,
  symbolJsEscape,
  type SymbolCategory,
} from "@/tools/html-symbols/html-symbols-data";

type CategoryFilter = SymbolCategory | "all";

export function SymbolsWorkspace() {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<CategoryFilter>("all");
  const defaultIndex = Math.max(
    0,
    HTML_SYMBOLS.findIndex((symbol) => symbol.char === "→"),
  );
  const [selectedIndex, setSelectedIndex] = React.useState(defaultIndex);
  const deferredQuery = React.useDeferredValue(query);
  const detailRef = React.useRef<HTMLElement>(null);

  const filtered = React.useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();
    return HTML_SYMBOLS.map((symbol, index) => ({ symbol, index })).filter(
      ({ symbol }) => {
        if (category !== "all" && symbol.category !== category) {
          return false;
        }
        if (!needle) {
          return true;
        }
        const text = [
          symbol.name.ru,
          symbol.name.en,
          symbol.char,
          symbol.entity,
          symbol.keywords.join(" "),
          `u+${symbolCodePoint(symbol.char)}`,
          symbolCodePoint(symbol.char),
        ]
          .join(" ")
          .toLowerCase();
        return text.includes(needle);
      },
    );
  }, [category, deferredQuery]);

  const selected = HTML_SYMBOLS[selectedIndex] ?? HTML_SYMBOLS[0]!;
  const selectedCategory =
    SYMBOL_CATEGORIES.find((item) => item.id === selected.category) ??
    SYMBOL_CATEGORIES[0]!;
  const name = i18n.language.startsWith("ru")
    ? selected.name.ru
    : selected.name.en;
  const cssCode = symbolCssEscape(selected.char);
  const jsCode = symbolJsEscape(selected.char);

  const selectSymbol = (index: number) => {
    setSelectedIndex(index);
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

  const copyText = async (
    text: string,
    label = name,
    glyph = selected.char,
  ) => {
    const copied = await copyToClipboard(text);
    if (copied) {
      toast.success(`${t("htmlSymbols.copied")}: ${label} ${glyph}`);
    } else {
      toast.error(t("htmlSymbols.copyFailed"));
    }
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
                placeholder={t("htmlSymbols.searchPlaceholder")}
                aria-label={t("htmlSymbols.searchLabel")}
                className="h-10 pl-9 pr-9 text-[13px]"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={t("htmlSymbols.clearSearch")}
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
              {t("htmlSymbols.results", { count: filtered.length })}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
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
              {t("htmlSymbols.all")}
            </button>
            {SYMBOL_CATEGORIES.map((item) => (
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
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="order-2 min-w-0 lg:order-1">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
                {filtered.map(({ symbol, index }) => {
                  const active = selectedIndex === index;
                  const symbolName = i18n.language.startsWith("ru")
                    ? symbol.name.ru
                    : symbol.name.en;

                  return (
                    <div
                      key={`${symbol.category}-${symbol.char}-${index}`}
                      className={cn(
                        "group relative overflow-hidden rounded-xl border bg-card shadow-card transition-colors",
                        active
                          ? "border-fig/35 bg-fig/[0.04]"
                          : "border-border/80 hover:border-fig/25",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => selectSymbol(index)}
                        aria-pressed={active}
                        className="flex w-full flex-col items-center gap-2 px-1.5 py-4 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                      >
                        <span
                          className="text-2xl leading-none"
                          aria-hidden="true"
                        >
                          {symbol.char}
                        </span>
                        <span className="w-full truncate text-[9px] text-muted-foreground">
                          {symbolName}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void copyText(symbol.char, symbolName, symbol.char)
                        }
                        aria-label={t("htmlSymbols.copyName", {
                          name: symbolName,
                        })}
                        title={t("htmlSymbols.copySymbol")}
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
                  {t("htmlSymbols.noResults")}
                </p>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  {t("htmlSymbols.noResultsHint")}
                </p>
              </div>
            )}
          </div>

          <aside
            ref={detailRef}
            className="order-1 min-w-0 scroll-mt-20 lg:order-2"
          >
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card lg:sticky lg:top-[84px]">
              <div className="border-b border-border/70 px-4 py-3.5">
                <h2 className="text-[13px] font-medium tracking-tight">
                  {t("htmlSymbols.selected")}
                </h2>
              </div>

              <div className="p-4">
                <div
                  className="grid min-h-[140px] place-items-center rounded-xl border border-border/70 bg-muted/30"
                  aria-hidden="true"
                >
                  <span className="font-sans text-6xl leading-none">
                    {selected.char}
                  </span>
                </div>

                <div className="mt-4">
                  <p className="text-[13px] font-medium">{name}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {t(selectedCategory.labelKey)} · U+
                    {symbolCodePoint(selected.char)}
                  </p>
                </div>

                <div className="mt-4 grid gap-1.5">
                  <button
                    type="button"
                    onClick={() => void copyText(selected.char)}
                    className="flex h-9 items-center justify-between gap-2 rounded-md border border-border/80 px-2.5 text-[10px] font-medium transition-colors hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span>{t("htmlSymbols.copySymbol")}</span>
                    <code className="font-mono text-[14px]">
                      {selected.char}
                    </code>
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyText(selected.entity)}
                    className="flex h-9 items-center justify-between gap-2 rounded-md border border-border/80 px-2.5 text-[10px] font-medium transition-colors hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span>{t("htmlSymbols.copyEntity")}</span>
                    <code className="truncate font-mono text-[9px] text-muted-foreground">
                      {selected.entity}
                    </code>
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyText(cssCode)}
                    className="flex h-9 items-center justify-between gap-2 rounded-md border border-border/80 px-2.5 text-[10px] font-medium transition-colors hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span>CSS</span>
                    <code className="truncate font-mono text-[9px] text-muted-foreground">
                      {cssCode}
                    </code>
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyText(jsCode)}
                    className="flex h-9 items-center justify-between gap-2 rounded-md border border-border/80 px-2.5 text-[10px] font-medium transition-colors hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span>JavaScript</span>
                    <code className="truncate font-mono text-[9px] text-muted-foreground">
                      {jsCode}
                    </code>
                  </button>
                </div>

                <p className="mt-4 border-t border-border/60 pt-3 text-[10px] leading-4 text-muted-foreground">
                  {t("htmlSymbols.note")}
                </p>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("htmlSymbols.results", { count: filtered.length })}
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
            <p className="eyebrow">{t("htmlSymbols.tipsEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              HTML
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("htmlSymbols.tipsTitle")}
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
                    {t(`htmlSymbols.${titleKey}`)}
                  </h3>
                  <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                    {t(`htmlSymbols.${textKey}`)}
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
