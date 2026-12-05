import * as React from "react";
import { Grid3X3, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { CodePanel } from "@/components/code-panel";
import {
  CUSTOM_COLUMN_EXAMPLES,
  DEFAULT_GRID,
  GRID_ALIGNS,
  GRID_LIMITS,
  GRID_PRESETS,
  clampGridSettings,
  generateGridCss,
  generateGridTailwind,
  gridTemplate,
  parseGridSettings,
  serializeGridSettings,
  type GridAlign,
  type GridSettings,
} from "@/tools/grid/grid-data";
import { cn } from "@/lib/utils";

const ALIGN_LABEL_KEYS: Record<GridAlign, string> = {
  stretch: "grid.alignStretch",
  start: "grid.alignStart",
  center: "grid.alignCenter",
  end: "grid.alignEnd",
};

interface RangeControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}

function RangeControl({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: RangeControlProps) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <span className="text-[11px] font-medium text-muted-foreground">
          {label}
        </span>
        <span className="font-mono text-[10px] tabular-nums text-foreground">
          {display}
        </span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(values) => onChange(values[0] ?? value)}
        thumbLabel={label}
        aria-label={label}
      />
    </div>
  );
}

function GridPreview({ settings }: { settings: GridSettings }) {
  const { t } = useTranslation();
  const template = gridTemplate(settings);

  return (
    <figure className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
      <figcaption className="flex flex-col gap-3 border-b border-border/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-fig/30 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-fig-soft" />
          </span>
          <h2 className="text-[13px] font-medium tracking-tight">
            {t("grid.preview")}
          </h2>
          <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            {t("grid.previewMeta")}
          </span>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
          {settings.mode === "auto"
            ? `auto-fit · min ${settings.minColumn}px`
            : `${settings.columns} cols`}{" "}
          · {settings.gap}px
        </span>
      </figcaption>

      <div className="preview-surface-light min-h-[420px] p-5 sm:p-8">
        <div
          role="img"
          aria-label={t("grid.previewLabel")}
          style={{
            display: "grid",
            gridTemplateColumns: template,
            gap: `${settings.gap}px`,
            gridAutoRows: `${settings.rowHeight}px`,
            alignItems: settings.align,
          }}
        >
          {Array.from({ length: 12 }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="flex min-h-10 items-start rounded-lg border border-fig/10 bg-card/80 px-2.5 py-2 shadow-[0_1px_2px_rgba(59,31,58,0.04)]"
            >
              <span className="font-mono text-[9px] tabular-nums text-muted-foreground">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}

export function GridWorkspace() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [settings, setSettings] = React.useState<GridSettings>(() =>
    parseGridSettings(searchParams),
  );
  const lastSerializedRef = React.useRef(serializeGridSettings(settings));

  React.useEffect(() => {
    const serialized = serializeGridSettings(settings);
    if (serialized === lastSerializedRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSearchParams(new URLSearchParams(serialized), { replace: true });
      lastSerializedRef.current = serialized;
    }, 250);

    return () => window.clearTimeout(timer);
  }, [setSearchParams, settings]);

  const updateSettings = (patch: Partial<GridSettings>) => {
    setSettings((current) => clampGridSettings({ ...current, ...patch }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_GRID);
    toast.success(t("grid.resetDone"));
  };

  const applyPreset = (preset: GridSettings) => {
    setSettings(preset);
  };

  return (
    <>
      <section className="container-page py-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-5">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <GridPreview settings={settings} />
          </div>

          <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <section className="border-b border-border/70 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Grid3X3
                      className="size-3.5 text-fig-soft"
                      aria-hidden="true"
                    />
                    <h2 className="text-[13px] font-medium tracking-tight">
                      {t("grid.settings")}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={resetSettings}
                    className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    {t("grid.reset")}
                  </button>
                </div>

                <div className="mt-4">
                  <Label>{t("grid.mode")}</Label>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ["fixed", t("grid.fixed")],
                        ["auto", t("grid.auto")],
                        ["custom", t("grid.custom")],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={settings.mode === value}
                        onClick={() => updateSettings({ mode: value })}
                        className={cn(
                          "rounded-md border px-1.5 py-2 text-[9px] leading-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                          settings.mode === value
                            ? "border-fig/30 bg-fig/[0.06] font-medium text-foreground"
                            : "border-border/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  {settings.mode === "fixed" ? (
                    <RangeControl
                      label={t("grid.columns")}
                      value={settings.columns}
                      min={GRID_LIMITS.columns[0]}
                      max={GRID_LIMITS.columns[1]}
                      step={1}
                      display={String(settings.columns)}
                      onChange={(value) => updateSettings({ columns: value })}
                    />
                  ) : settings.mode === "auto" ? (
                    <RangeControl
                      label={t("grid.minColumn")}
                      value={settings.minColumn}
                      min={GRID_LIMITS.minColumn[0]}
                      max={GRID_LIMITS.minColumn[1]}
                      step={10}
                      display={t("grid.pxValue", {
                        value: settings.minColumn,
                      })}
                      onChange={(value) => updateSettings({ minColumn: value })}
                    />
                  ) : (
                    <div>
                      <Label htmlFor="grid-columns-template">
                        {t("grid.customColumns")}
                      </Label>
                      <Input
                        id="grid-columns-template"
                        value={settings.customColumns}
                        onChange={(event) =>
                          updateSettings({
                            customColumns: event.target.value,
                          })
                        }
                        placeholder="1fr 2fr"
                        aria-invalid={!settings.customColumns.trim()}
                        aria-describedby={
                          !settings.customColumns.trim()
                            ? "grid-columns-template-error"
                            : "grid-columns-template-hint"
                        }
                        spellCheck={false}
                        autoComplete="off"
                        className="mt-1 h-9 font-mono text-[11px]"
                      />
                      <p
                        id={
                          !settings.customColumns.trim()
                            ? "grid-columns-template-error"
                            : "grid-columns-template-hint"
                        }
                        className={cn(
                          "mt-1.5 text-[9.5px] leading-4",
                          !settings.customColumns.trim()
                            ? "text-destructive"
                            : "text-muted-foreground",
                        )}
                      >
                        {!settings.customColumns.trim()
                          ? t("grid.customRequired")
                          : t("grid.customHint")}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {CUSTOM_COLUMN_EXAMPLES.map((example) => (
                          <button
                            key={example}
                            type="button"
                            onClick={() =>
                              updateSettings({ customColumns: example })
                            }
                            className="rounded border border-border/70 px-1.5 py-1 font-mono text-[9px] text-muted-foreground transition-colors hover:border-fig/25 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                          >
                            {example}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <RangeControl
                    label={t("grid.gap")}
                    value={settings.gap}
                    min={GRID_LIMITS.gap[0]}
                    max={GRID_LIMITS.gap[1]}
                    step={4}
                    display={t("grid.pxValue", { value: settings.gap })}
                    onChange={(value) => updateSettings({ gap: value })}
                  />

                  <RangeControl
                    label={t("grid.rowHeight")}
                    value={settings.rowHeight}
                    min={GRID_LIMITS.rowHeight[0]}
                    max={GRID_LIMITS.rowHeight[1]}
                    step={8}
                    display={t("grid.pxValue", { value: settings.rowHeight })}
                    onChange={(value) => updateSettings({ rowHeight: value })}
                  />
                </div>

                <div className="mt-5">
                  <Label>{t("grid.align")}</Label>
                  <div className="mt-2 grid grid-cols-4 gap-1">
                    {GRID_ALIGNS.map((align) => (
                      <button
                        key={align}
                        type="button"
                        aria-pressed={settings.align === align}
                        onClick={() => updateSettings({ align })}
                        className={cn(
                          "rounded-md border px-1.5 py-2 font-mono text-[9px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                          settings.align === align
                            ? "border-fig/30 bg-fig/[0.06] text-foreground"
                            : "border-border/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                        )}
                      >
                        {t(ALIGN_LABEL_KEYS[align])}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 border-t border-border/60 pt-4">
                  <Label>{t("grid.presets")}</Label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {GRID_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset.settings)}
                        className="rounded-full border border-border/80 px-2.5 py-1.5 text-[9px] text-muted-foreground transition-colors hover:border-fig/25 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        {t(preset.labelKey)}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <section className="p-4 sm:p-5">
                <p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  {t("grid.urlSynced")}
                </p>
              </section>
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <CodePanel
              title={t("grid.codeTitle")}
              formats={[
                {
                  id: "css",
                  label: t("grid.css"),
                  code: generateGridCss(settings),
                  note: "grid-template-columns",
                },
                {
                  id: "tailwind",
                  label: t("grid.tailwind"),
                  code: generateGridTailwind(settings),
                  note: "grid-cols",
                },
              ]}
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("grid.urlSynced")}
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
            <p className="eyebrow">{t("grid.tipsEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              CSS Grid
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("grid.tipsTitle")}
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
                    {t(`grid.${titleKey}`)}
                  </h3>
                  <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                    {t(`grid.${textKey}`)}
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
