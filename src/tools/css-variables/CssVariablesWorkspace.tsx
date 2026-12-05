import * as React from "react";
import type { CopyIconHandle } from "lucide-animated";
import { CopyIcon } from "lucide-animated";
import { Check, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import {
  TOKEN_GROUPS,
  createToken,
  generateCss,
  generateJson,
  generateTailwind,
  groupForId,
  normalizeColorValue,
  sanitizeTokenName,
  uniqueTokenName,
  type DesignToken,
  type TokenGroupDefinition,
} from "@/tools/css-variables/css-variables-data";
import { cn, copyToClipboard } from "@/lib/utils";

type CodeFormat = "css" | "tailwind" | "json";

type CssVariables = React.CSSProperties & Record<`--${string}`, string>;

interface TokenRowProps {
  token: DesignToken;
  group: TokenGroupDefinition;
  groupCount: number;
  onUpdate: (id: string, patch: Partial<DesignToken>) => void;
  onNameBlur: (token: DesignToken) => void;
  onValueBlur: (token: DesignToken) => void;
  onRemove: (token: DesignToken) => void;
}

function TokenRow({
  token,
  group,
  groupCount,
  onUpdate,
  onNameBlur,
  onValueBlur,
  onRemove,
}: TokenRowProps) {
  const { t } = useTranslation();
  const isColor = group.id === "color";
  const colorValue = normalizeColorValue(token.value) ?? "#000000";

  return (
    <div className="rounded-lg border border-border/75 bg-background/40 p-2.5">
      <div className="flex items-center gap-2">
        {isColor ? (
          <label
            className="relative size-7 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border/80 shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card"
            style={{ backgroundColor: colorValue }}
          >
            <input
              type="color"
              value={colorValue}
              onChange={(event) =>
                onUpdate(token.id, {
                  value: event.target.value.toUpperCase(),
                })
              }
              aria-label={`${t("cssVars.colorHint")}: ${token.name}`}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
          </label>
        ) : (
          <span
            aria-hidden="true"
            className="grid size-7 shrink-0 place-items-center rounded-md bg-muted/50"
          >
            {group.id === "space" ? (
              <span className="h-px w-4 bg-fig" />
            ) : (
              <span className="size-3.5 rounded-[4px] border border-fig" />
            )}
          </span>
        )}

        <div className="flex min-w-0 flex-1 items-center gap-1">
          <span className="shrink-0 font-mono text-[9px] text-muted-foreground">
            --{group.prefix}-
          </span>
          <Input
            value={token.name}
            onChange={(event) =>
              onUpdate(token.id, {
                name: sanitizeTokenName(event.target.value),
              })
            }
            onBlur={() => onNameBlur(token)}
            aria-label={`${t("cssVars.name")}: ${token.name}`}
            spellCheck={false}
            autoComplete="off"
            className="h-8 min-w-0 flex-1 rounded-md border-transparent bg-transparent px-1.5 font-mono text-[11px] shadow-none hover:border-border focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/25"
          />
        </div>

        <button
          type="button"
          onClick={() => onRemove(token)}
          disabled={groupCount <= 1}
          title={t("cssVars.keepOne")}
          aria-label={t("cssVars.removeToken", { name: token.name })}
          className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/[0.06] hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-1.5 flex items-center gap-2 pl-9">
        <span className="shrink-0 font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
          {t("cssVars.value")}
        </span>
        {isColor ? (
          <span className="min-w-0 flex-1 truncate font-mono text-[10px] uppercase tabular-nums text-foreground">
            {colorValue}
          </span>
        ) : (
          <Input
            value={token.value}
            onChange={(event) =>
              onUpdate(token.id, { value: event.target.value })
            }
            onBlur={() => onValueBlur(token)}
            aria-label={`${t("cssVars.value")}: ${token.name}`}
            spellCheck={false}
            autoComplete="off"
            className="h-7 min-w-0 flex-1 rounded-md px-1.5 font-mono text-[10px] shadow-none"
          />
        )}
      </div>
    </div>
  );
}

interface TokensPreviewProps {
  tokens: DesignToken[];
  variables: CssVariables;
}

function TokensPreview({ tokens, variables }: TokensPreviewProps) {
  const { t } = useTranslation();
  const colorTokens = tokens.filter((token) => token.group === "color");
  const count = `${String(tokens.length).padStart(2, "0")}`;

  return (
    <figure className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
      <figcaption className="flex flex-col gap-3 border-b border-border/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-fig/30 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-fig-soft" />
          </span>
          <h2 className="text-[13px] font-medium tracking-tight">
            {t("cssVars.preview")}
          </h2>
          <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            {t("cssVars.previewMeta")}
          </span>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
          {count} / {t("cssVars.tokens")}
        </span>
      </figcaption>

      <div className="preview-surface-light relative flex min-h-[440px] items-center justify-center overflow-hidden px-5 py-10 sm:px-10">
        <div className="relative w-full max-w-[540px]" style={variables}>
          <div
            className="relative overflow-hidden rounded-[var(--radius-lg,24px)] border border-[#3B1F3A]/10 p-[var(--space-6,1.5rem)] shadow-[0_2px_4px_rgba(59,31,58,0.05),0_30px_60px_-24px_rgba(59,31,58,0.35)]"
            style={{
              backgroundColor: "var(--color-surface, #F7F3ED)",
              color: "var(--color-ink, #261B24)",
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p
                  className="font-mono text-[8px] uppercase tracking-[0.16em]"
                  style={{ color: "var(--color-brand, #3B1F3A)" }}
                >
                  {t("cssVars.previewEyebrow")}
                </p>
                <h3 className="mt-4 max-w-[15ch] text-[clamp(1.6rem,3.3vw,2.4rem)] font-medium leading-[1.02] tracking-[-0.055em]">
                  {t("cssVars.previewHeading")}
                </h3>
              </div>
              <span
                className="shrink-0 rounded-full px-2.5 py-1 font-mono text-[8px] uppercase tracking-wider"
                style={{
                  backgroundColor: "var(--color-accent, #C89DBA)",
                  color: "var(--color-ink, #261B24)",
                }}
              >
                {t("cssVars.previewBadge")}
              </span>
            </div>

            <p
              className="mt-4 max-w-[44ch] text-[12px] leading-5"
              style={{
                color: "var(--color-ink, #261B24)",
                opacity: 0.72,
              }}
            >
              {t("cssVars.previewBody")}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center rounded-[var(--radius-sm,8px)] px-[var(--space-4,1rem)] py-[var(--space-2,0.5rem)] text-[11px] font-medium"
                style={{
                  backgroundColor: "var(--color-brand, #3B1F3A)",
                  color: "var(--color-surface, #F7F3ED)",
                }}
              >
                {t("cssVars.previewButton")}
              </span>
              <span
                className="inline-flex items-center rounded-[var(--radius-sm,8px)] border px-[var(--space-3,0.75rem)] py-[var(--space-2,0.5rem)] font-mono text-[9px]"
                style={{
                  borderColor: "var(--color-brand, #3B1F3A)",
                  color: "var(--color-brand, #3B1F3A)",
                }}
              >
                --color-brand
              </span>
            </div>

            <div
              className="mt-8 flex items-center gap-1.5 border-t pt-4"
              style={{ borderColor: "rgba(38, 27, 36, 0.12)" }}
            >
              {colorTokens.slice(0, 7).map((token) => (
                <span
                  key={token.id}
                  className="size-5 rounded-full ring-1 ring-black/10"
                  style={{ backgroundColor: token.value }}
                  title={`--color-${token.name}`}
                  aria-hidden="true"
                />
              ))}
            </div>
          </div>
        </div>

        <p className="absolute bottom-4 left-5 font-mono text-[8px] uppercase tracking-[0.16em] text-[#3B1F3A]/75">
          tokens / live
        </p>
        <p className="absolute bottom-4 right-5 font-mono text-[8px] uppercase tracking-[0.16em] text-[#3B1F3A]/75">
          susa~
        </p>
      </div>
    </figure>
  );
}

interface CodePanelProps {
  tokens: DesignToken[];
}

function CodePanel({ tokens }: CodePanelProps) {
  const { t } = useTranslation();
  const [format, setFormat] = React.useState<CodeFormat>("css");
  const [justCopied, setJustCopied] = React.useState(false);
  const copyIconRef = React.useRef<CopyIconHandle>(null);
  const timeoutRef = React.useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const codeByFormat: Record<CodeFormat, string> = {
    css: generateCss(tokens),
    tailwind: generateTailwind(tokens),
    json: generateJson(tokens),
  };
  const code = codeByFormat[format];
  const formatLabel = {
    css: t("cssVars.css"),
    tailwind: t("cssVars.tailwind"),
    json: t("cssVars.json"),
  }[format];

  React.useEffect(
    () => () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  const copyCode = async () => {
    const copied = await copyToClipboard(code);
    if (!copied) {
      toast.error(t("cssVars.copyFailed"));
      return;
    }

    setJustCopied(true);
    toast.success(t("cssVars.codeCopied"));
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => setJustCopied(false), 2000);
  };

  return (
    <section
      aria-labelledby="css-vars-code-title"
      className="overflow-hidden rounded-2xl border border-[#3a2a35] bg-[#211820] text-[#f4ede7] shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <h2
            id="css-vars-code-title"
            className="hidden text-[11px] font-medium tracking-tight text-white/70 sm:block"
          >
            {t("cssVars.codeTitle")}
          </h2>
          <div
            role="group"
            aria-label={t("cssVars.codeTitle")}
            className="inline-flex h-8 items-center gap-0.5 rounded-md bg-white/[0.045] p-0.5"
          >
            {(
              [
                ["css", t("cssVars.css")],
                ["tailwind", t("cssVars.tailwind")],
                ["json", t("cssVars.json")],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={format === value}
                onClick={() => setFormat(value)}
                className={cn(
                  "h-7 rounded px-2.5 text-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50",
                  format === value
                    ? "bg-white/10 font-medium text-white"
                    : "text-white/60 hover:text-white/90",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void copyCode()}
          onMouseEnter={() => {
            if (!shouldReduceMotion) copyIconRef.current?.startAnimation();
          }}
          onMouseLeave={() => copyIconRef.current?.stopAnimation()}
          onFocus={() => {
            if (!shouldReduceMotion) copyIconRef.current?.startAnimation();
          }}
          onBlur={() => copyIconRef.current?.stopAnimation()}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/[0.12] px-2.5 text-[10px] font-medium text-white/80 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#211820]"
        >
          {justCopied ? (
            <Check className="size-3.5" aria-hidden="true" />
          ) : (
            <CopyIcon
              ref={copyIconRef}
              size={14}
              aria-hidden="true"
              animateOnHover={!shouldReduceMotion}
            />
          )}
          {justCopied ? t("cssVars.copied") : t("cssVars.copy")}
        </button>
      </div>

      <pre
        tabIndex={0}
        aria-label={t("cssVars.codeLabel", { format: formatLabel })}
        className="max-h-[410px] overflow-auto px-4 py-4 font-mono text-[11.5px] leading-[1.8] text-[#e8dce7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/40 sm:px-5 sm:text-[12px]"
      >
        <code>{code}</code>
      </pre>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] px-4 py-2.5 font-mono text-[9px] uppercase tracking-wider text-white/65">
        <span>{formatLabel}</span>
        <span>
          {format === "tailwind" ? t("cssVars.tailwindNote") : "var()"}
        </span>
      </div>
    </section>
  );
}

interface CssVariablesWorkspaceProps {
  tokens: DesignToken[];
  setTokens: React.Dispatch<React.SetStateAction<DesignToken[]>>;
  resetTokens: () => void;
}

export function CssVariablesWorkspace({
  tokens,
  setTokens,
  resetTokens,
}: CssVariablesWorkspaceProps) {
  const { t } = useTranslation();
  const variables = React.useMemo(() => {
    const values: CssVariables = {};
    for (const token of tokens) {
      values[`--${token.group}-${token.name}`] = token.value;
    }
    return values;
  }, [tokens]);

  const updateToken = (id: string, patch: Partial<DesignToken>) => {
    setTokens((current) =>
      current.map((token) =>
        token.id === id ? { ...token, ...patch } : token,
      ),
    );
  };

  const normalizeTokenName = (token: DesignToken) => {
    setTokens((current) => {
      const name = uniqueTokenName(current, token.group, token.name, token.id);
      return current.map((item) =>
        item.id === token.id ? { ...item, name } : item,
      );
    });
  };

  const normalizeTokenValue = (token: DesignToken) => {
    if (token.value.trim()) {
      return;
    }
    const group = groupForId(token.group);
    updateToken(token.id, { value: group.defaultValue });
  };

  const addToken = (group: TokenGroupDefinition) => {
    setTokens((current) => {
      const name = uniqueTokenName(current, group.id, group.defaultName);
      return [...current, createToken(group.id, name, group.defaultValue)];
    });
    toast.success(t("cssVars.tokenAdded"));
  };

  const removeToken = (token: DesignToken) => {
    const groupTokens = tokens.filter((item) => item.group === token.group);
    if (groupTokens.length <= 1) {
      toast(t("cssVars.keepOne"));
      return;
    }
    setTokens((current) => current.filter((item) => item.id !== token.id));
    toast.success(t("cssVars.tokenRemoved"));
  };

  const tokenCount = tokens.length;

  return (
    <>
      <section className="container-page py-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-5">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <TokensPreview tokens={tokens} variables={variables} />
          </div>

          <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="lg:pb-1">
              <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
                <section className="border-b border-border/70 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2">
                      <h2 className="text-[13px] font-medium tracking-tight">
                        {t("cssVars.tokens")}
                      </h2>
                      <span className="font-mono text-[9px] text-muted-foreground">
                        {t("cssVars.tokenCount", { count: tokenCount })}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={resetTokens}
                      className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <RotateCcw className="size-3" aria-hidden="true" />
                      {t("cssVars.reset")}
                    </button>
                  </div>

                  <div className="mt-4 space-y-5">
                    {TOKEN_GROUPS.map((group) => {
                      const groupTokens = tokens.filter(
                        (token) => token.group === group.id,
                      );

                      return (
                        <section key={group.id}>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <div className="flex items-baseline gap-2">
                              <h3 className="text-[11px] font-medium text-foreground">
                                {t(group.labelKey)}
                              </h3>
                              <span className="font-mono text-[9px] text-muted-foreground">
                                {t("cssVars.tokenCount", {
                                  count: groupTokens.length,
                                })}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => addToken(group)}
                              aria-label={t(group.addLabelKey)}
                              className="inline-flex items-center gap-1 rounded-md border border-border/80 px-2 py-1 text-[9px] text-muted-foreground transition-colors hover:border-fig/25 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                            >
                              <Plus className="size-3" aria-hidden="true" />
                              {t("cssVars.add")}
                            </button>
                          </div>

                          <div className="space-y-2">
                            {groupTokens.map((token) => (
                              <TokenRow
                                key={token.id}
                                token={token}
                                group={group}
                                groupCount={groupTokens.length}
                                onUpdate={updateToken}
                                onNameBlur={normalizeTokenName}
                                onValueBlur={normalizeTokenValue}
                                onRemove={removeToken}
                              />
                            ))}
                          </div>
                        </section>
                      );
                    })}
                  </div>
                </section>

                <section className="p-4 sm:p-5">
                  <p className="text-[10px] leading-5 text-muted-foreground">
                    {t("cssVars.tailwindNote")}
                  </p>
                  <p className="mt-2 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {t("cssVars.urlSynced")}
                  </p>
                </section>
              </div>
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <CodePanel tokens={tokens} />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("cssVars.urlSynced")}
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
            <p className="eyebrow">{t("cssVars.tipsEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Tokens
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("cssVars.tipsTitle")}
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
                    {t(`cssVars.${titleKey}`)}
                  </h3>
                  <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                    {t(`cssVars.${textKey}`)}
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
