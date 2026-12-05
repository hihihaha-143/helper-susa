import * as React from "react";
import type { SearchIconHandle } from "lucide-animated";
import { SearchIcon } from "lucide-animated";
import { X, CornerDownLeft } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  categories,
  localize,
  tools,
  type Category,
  type Tool,
} from "@/config/tools.config";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";

type SearchResult =
  | { kind: "category"; category: Category; id: string }
  | { kind: "tool"; tool: Tool; id: string };

function normalize(value: string) {
  return value.toLocaleLowerCase("ru").replace(/ё/g, "е").trim();
}

function MatchText({ text, query }: { text: string; query: string }) {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) {
    return <>{text}</>;
  }

  const normalizedText = normalize(text);
  const index = normalizedText.indexOf(normalizedQuery);
  if (index === -1) {
    return <>{text}</>;
  }

  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-[2px] bg-fig/10 px-0.5 text-inherit">
        {text.slice(index, index + normalizedQuery.length)}
      </mark>
      {text.slice(index + normalizedQuery.length)}
    </>
  );
}

export function SiteSearch() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const searchIconRef = React.useRef<SearchIconHandle>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebouncedValue(query, 180);
  const [open, setOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isMac, setIsMac] = React.useState(true);

  React.useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/i.test(navigator.platform));
  }, []);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target?.isContentEditable ||
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";

      if (document.querySelector('[role="dialog"]')) {
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
        return;
      }

      if (
        (event.key === "/" || event.code === "Slash") &&
        !isEditable &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  React.useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const results = React.useMemo<SearchResult[]>(() => {
    const q = normalize(debouncedQuery);
    if (!q) {
      return [];
    }

    const categoryMatches = categories
      .filter((category) => {
        const title = localize(category.title, i18n.language);
        const description = localize(category.description, i18n.language);
        const keywords = category.keywords
          .map((keyword) => localize(keyword, i18n.language))
          .join(" ");
        return (
          normalize(title).includes(q) ||
          normalize(description).includes(q) ||
          normalize(keywords).includes(q)
        );
      })
      .map<SearchResult>((category) => ({
        kind: "category",
        category,
        id: `category-${category.id}`,
      }));

    const toolMatches = tools
      .filter((tool) => {
        const title = localize(tool.name, i18n.language);
        const description = localize(tool.description, i18n.language);
        const category = categories.find((item) => item.id === tool.categoryId);
        const categoryTitle = category
          ? localize(category.title, i18n.language)
          : "";
        const keywords = tool.keywords
          .map((keyword) => localize(keyword, i18n.language))
          .join(" ");
        return (
          normalize(title).includes(q) ||
          normalize(categoryTitle).includes(q) ||
          normalize(tool.tags.join(" ")).includes(q) ||
          normalize(keywords).includes(q) ||
          normalize(description).includes(q)
        );
      })
      .map<SearchResult>((tool) => ({
        kind: "tool",
        tool,
        id: `tool-${tool.id}`,
      }));

    return [...categoryMatches, ...toolMatches];
  }, [debouncedQuery, i18n.language]);

  const categoryResults = results.filter(
    (result): result is Extract<SearchResult, { kind: "category" }> =>
      result.kind === "category",
  );
  const toolResults = results.filter(
    (result): result is Extract<SearchResult, { kind: "tool" }> =>
      result.kind === "tool",
  );

  React.useEffect(() => {
    setActiveIndex(0);
  }, [debouncedQuery]);

  const showPanel = open && query.trim().length > 0;
  const isDebouncing =
    Boolean(query.trim()) && query.trim() !== debouncedQuery.trim();
  const activeResult = results[activeIndex];
  const optionId = (id: string) => `site-search-option-${id}`;

  const closeAndReset = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  const selectResult = (result: SearchResult) => {
    navigate(
      result.kind === "category"
        ? `/#category-${result.category.id}`
        : result.tool.path,
    );
    closeAndReset();
  };

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!showPanel) {
        setOpen(true);
        return;
      }
      setActiveIndex((index) =>
        results.length === 0 ? 0 : (index + 1) % results.length,
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!showPanel) {
        setOpen(true);
        return;
      }
      setActiveIndex((index) =>
        results.length === 0
          ? 0
          : (index - 1 + results.length) % results.length,
      );
      return;
    }

    if (event.key === "Enter" && showPanel && activeResult && !isDebouncing) {
      event.preventDefault();
      selectResult(activeResult);
      return;
    }

    if (event.key === "Tab") {
      setOpen(false);
    }
  };

  const renderOption = (result: SearchResult) => {
    const flatIndex = results.findIndex((item) => item.id === result.id);
    const isActive = flatIndex === activeIndex;

    if (result.kind === "category") {
      return (
        <li key={result.id} role="presentation">
          <button
            id={optionId(result.id)}
            type="button"
            role="option"
            aria-selected={isActive}
            tabIndex={-1}
            onMouseEnter={() => setActiveIndex(flatIndex)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => selectResult(result)}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
              isActive ? "bg-accent/80" : "hover:bg-accent/50",
            )}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-md border border-border/70 bg-card font-mono text-[10px] text-muted-foreground">
              {String(result.category.index).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-foreground">
                <MatchText
                  text={localize(result.category.title, i18n.language)}
                  query={debouncedQuery}
                />
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                {t("common.toolsCount", {
                  count: tools.filter(
                    (tool) => tool.categoryId === result.category.id,
                  ).length,
                })}
              </span>
            </span>
            <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              {t("home.searchCategories")}
            </span>
          </button>
        </li>
      );
    }

    const category = categories.find(
      (item) => item.id === result.tool.categoryId,
    );

    return (
      <li key={result.id} role="presentation">
        <button
          id={optionId(result.id)}
          type="button"
          role="option"
          aria-selected={isActive}
          tabIndex={-1}
          onMouseEnter={() => setActiveIndex(flatIndex)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => selectResult(result)}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
            isActive ? "bg-accent/80" : "hover:bg-accent/50",
          )}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-fig/5 text-fig">
            <SearchIcon size={15} aria-hidden="true" animateOnHover={false} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-foreground">
              <MatchText
                text={localize(result.tool.name, i18n.language)}
                query={debouncedQuery}
              />
            </span>
            <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
              {category
                ? localize(category.title, i18n.language)
                : result.tool.tags[0]}
            </span>
          </span>
          <CornerDownLeft
            className="size-3.5 text-muted-foreground"
            aria-hidden="true"
          />
        </button>
      </li>
    );
  };

  return (
    <div ref={containerRef} className="relative z-20 w-full max-w-2xl">
      <label htmlFor="site-search" className="sr-only">
        {t("home.searchLabel")}
      </label>
      <div
        className={cn(
          "relative flex min-h-[62px] items-center rounded-2xl border border-border bg-card px-4 shadow-card transition-[border-color,box-shadow] duration-300 sm:min-h-[68px] sm:px-5",
          open &&
            "border-fig/25 shadow-[0_0_0_4px_hsl(var(--fig)/0.07),0_16px_40px_-24px_hsl(var(--shadow-color)/0.4)]",
        )}
      >
        <SearchIcon
          ref={searchIconRef}
          size={21}
          aria-hidden="true"
          animateOnHover={false}
          className="mr-3 shrink-0 text-fig-soft sm:mr-4"
        />
        <input
          ref={inputRef}
          id="site-search"
          type="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls="site-search-results"
          aria-autocomplete="list"
          aria-activedescendant={
            showPanel && !isDebouncing && activeResult
              ? optionId(activeResult.id)
              : undefined
          }
          aria-describedby="site-search-hint"
          autoComplete="off"
          spellCheck={false}
          placeholder={t("home.searchPlaceholder")}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setOpen(true);
            if (!shouldReduceMotion) searchIconRef.current?.startAnimation();
          }}
          onBlur={() => searchIconRef.current?.stopAnimation()}
          onKeyDown={onInputKeyDown}
          className="h-[58px] min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground sm:text-base [&::-webkit-search-cancel-button]:hidden"
        />

        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOpen(false);
              inputRef.current?.focus();
            }}
            aria-label={t("common.reset")}
            className="mr-1 grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}

        <div
          className="ml-2 hidden shrink-0 items-center gap-1 sm:flex"
          aria-hidden="true"
        >
          <kbd className="rounded border border-border/80 bg-muted/70 px-1.5 py-1 font-mono text-[9px] text-muted-foreground">
            {isMac ? "⌘" : "Ctrl"} K
          </kbd>
          <kbd className="rounded border border-border/80 bg-muted/70 px-1.5 py-1 font-mono text-[9px] text-muted-foreground">
            /
          </kbd>
        </div>
      </div>
      <p
        id="site-search-hint"
        className="mt-2.5 flex items-center gap-2 px-1 text-[11px] text-muted-foreground"
      >
        <span>{t("home.searchHint")}</span>
      </p>

      <p className="sr-only" aria-live="polite">
        {showPanel
          ? isDebouncing
            ? t("home.searching")
            : results.length > 0
              ? t("home.searchResults", { count: results.length })
              : t("home.searchEmpty")
          : ""}
      </p>

      {showPanel ? (
        <div
          id="site-search-results"
          role="listbox"
          aria-busy={isDebouncing}
          aria-label={t("home.searchLabel")}
          className="absolute inset-x-0 top-[calc(100%+10px)] max-h-[min(60dvh,480px)] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-popover p-2 shadow-card-hover"
        >
          {isDebouncing ? (
            <div
              className="flex items-center justify-center gap-2 px-4 py-8 text-[12px] text-muted-foreground"
              aria-hidden="true"
            >
              <span className="size-3 animate-spin rounded-full border border-border border-t-fig" />
              {t("home.searching")}
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-9 text-center">
              <div className="mx-auto grid size-10 place-items-center rounded-full border border-border bg-muted/40 text-muted-foreground">
                <SearchIcon
                  size={18}
                  aria-hidden="true"
                  animateOnHover={false}
                />
              </div>
              <p className="mt-3 text-sm font-medium text-foreground">
                {t("home.searchEmpty")}
              </p>
              <p className="mx-auto mt-1 max-w-xs text-[12px] leading-5 text-muted-foreground">
                {t("home.searchEmptyHint")}
              </p>
            </div>
          ) : (
            <>
              {categoryResults.length > 0 ? (
                <div role="group" aria-labelledby="search-group-categories">
                  <p
                    id="search-group-categories"
                    className="px-3 pb-1 pt-2 font-mono text-[9px] uppercase tracking-widest text-muted-foreground"
                  >
                    {t("home.searchCategories")}
                  </p>
                  <ul role="presentation">
                    {categoryResults.map(renderOption)}
                  </ul>
                </div>
              ) : null}
              {toolResults.length > 0 ? (
                <div
                  role="group"
                  aria-labelledby="search-group-tools"
                  className={cn(
                    categoryResults.length > 0 &&
                      "mt-1 border-t border-border/60 pt-1",
                  )}
                >
                  <p
                    id="search-group-tools"
                    className="px-3 pb-1 pt-2 font-mono text-[9px] uppercase tracking-widest text-muted-foreground"
                  >
                    {t("home.searchTools")}
                  </p>
                  <ul role="presentation">{toolResults.map(renderOption)}</ul>
                </div>
              ) : null}
            </>
          )}

          <div className="mt-2 flex items-center justify-between border-t border-border/60 px-3 pb-1 pt-2.5 text-[10px] text-muted-foreground">
            <span aria-hidden="true">↑ ↓</span>
            <span aria-hidden="true" className="flex items-center gap-1">
              <kbd className="rounded border border-border px-1 py-0.5 font-mono text-[9px]">
                ↵
              </kbd>
              {t("common.open")}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
