import * as React from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { CodePanel } from "@/components/code-panel";
import { normalizeHex } from "@/lib/color";
import { cn } from "@/lib/utils";
import {
  GRADIENT_LIMITS,
  GRADIENT_PRESETS,
  GRADIENT_TYPES,
  RADIAL_SHAPES,
  clampGradient,
  createDefaultGradient,
  createMeshBlob,
  createStop,
  generateGradientCss,
  generateGradientInline,
  generateGradientTailwind,
  gradientBackgroundColor,
  gradientValue,
  parseGradient,
  serializeGradient,
  type GradientSettings,
  type GradientStop,
  type GradientType,
  type MeshBlob,
  type RadialShape,
} from "@/tools/gradient/gradient-data";

const TYPE_KEYS: Record<GradientType, string> = {
  linear: "gradient.linear",
  radial: "gradient.radial",
  conic: "gradient.conic",
  mesh: "gradient.mesh",
};

const SHAPE_KEYS: Record<RadialShape, string> = {
  circle: "gradient.circle",
  ellipse: "gradient.ellipse",
};

interface StopRowProps {
  stop: GradientStop;
  index: number;
  canRemove: boolean;
  onChange: (id: string, patch: Partial<GradientStop>) => void;
  onRemove: (id: string) => void;
}

function StopRow({ stop, index, canRemove, onChange, onRemove }: StopRowProps) {
  const { t } = useTranslation();
  const [hexDraft, setHexDraft] = React.useState(stop.color);

  React.useEffect(() => {
    setHexDraft(stop.color);
  }, [stop.color]);

  const commitHex = (value: string) => {
    setHexDraft(value);
    const normalized = normalizeHex(value);
    if (normalized) {
      onChange(stop.id, { color: normalized });
    }
  };

  return (
    <div className="rounded-lg border border-border/75 bg-background/40 p-2.5">
      <div className="flex items-center gap-2">
        <label
          className="relative size-7 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border/80 shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card"
          style={{ backgroundColor: stop.color }}
        >
          <input
            type="color"
            value={normalizeHex(stop.color) ?? "#000000"}
            onChange={(event) =>
              onChange(stop.id, {
                color: event.target.value.toUpperCase(),
              })
            }
            aria-label={t("gradient.stopColor", { index: index + 1 })}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
        <Input
          value={hexDraft}
          onChange={(event) => commitHex(event.target.value)}
          onBlur={() => {
            const normalized = normalizeHex(hexDraft);
            setHexDraft(normalized ?? stop.color);
          }}
          aria-label={t("gradient.stopColor", { index: index + 1 })}
          spellCheck={false}
          autoComplete="off"
          className="h-8 min-w-0 flex-1 font-mono text-[11px] uppercase"
        />
        <button
          type="button"
          onClick={() => onRemove(stop.id)}
          disabled={!canRemove}
          title={t("gradient.minStops")}
          aria-label={t("gradient.removeStop", { index: index + 1 })}
          className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/[0.06] hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-2">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
            {t("gradient.stopPosition", { index: index + 1 })}
          </span>
          <span className="font-mono text-[9px] tabular-nums text-foreground">
            {t("gradient.percent", {
              value: Math.round(stop.position),
            })}
          </span>
        </div>
        <Slider
          value={[stop.position]}
          min={GRADIENT_LIMITS.position[0]}
          max={GRADIENT_LIMITS.position[1]}
          step={1}
          onValueChange={(values) =>
            onChange(stop.id, { position: values[0] ?? stop.position })
          }
          thumbLabel={t("gradient.stopPosition", { index: index + 1 })}
          aria-label={t("gradient.stopPosition", { index: index + 1 })}
          className="py-1.5"
        />
      </div>
    </div>
  );
}

interface ColorEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorEditor({ label, value, onChange }: ColorEditorProps) {
  const [draft, setDraft] = React.useState(value);

  React.useEffect(() => {
    setDraft(value);
  }, [value]);

  const commit = (next: string) => {
    setDraft(next);
    const normalized = normalizeHex(next);
    if (normalized) {
      onChange(normalized);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <label
        className="relative size-7 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border/80 shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card"
        style={{ backgroundColor: value }}
      >
        <input
          type="color"
          value={normalizeHex(value) ?? "#000000"}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          aria-label={label}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </label>
      <Input
        value={draft}
        onChange={(event) => commit(event.target.value)}
        onBlur={() => {
          const normalized = normalizeHex(draft);
          setDraft(normalized ?? value);
        }}
        aria-label={label}
        spellCheck={false}
        autoComplete="off"
        className="h-8 min-w-0 flex-1 font-mono text-[11px] uppercase"
      />
    </div>
  );
}

interface MiniRangeProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
}

function MiniRange({ label, value, onChange }: MiniRangeProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span className="font-mono text-[9px] tabular-nums text-foreground">
          {Math.round(value)}%
        </span>
      </div>
      <Slider
        value={[value]}
        min={0}
        max={100}
        step={1}
        onValueChange={(values) => onChange(values[0] ?? value)}
        thumbLabel={label}
        aria-label={label}
        className="py-1.5"
      />
    </div>
  );
}

interface MeshBlobRowProps {
  blob: MeshBlob;
  index: number;
  onChange: (id: string, patch: Partial<MeshBlob>) => void;
}

function MeshBlobRow({ blob, index, onChange }: MeshBlobRowProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-lg border border-border/75 bg-background/40 p-2.5">
      <ColorEditor
        label={t("gradient.blobColor", { index: index + 1 })}
        value={blob.color}
        onChange={(color) => onChange(blob.id, { color })}
      />
      <div className="mt-2 grid grid-cols-2 gap-x-3">
        <MiniRange
          label={`${t("gradient.blobX")} ${index + 1}`}
          value={blob.x}
          onChange={(x) => onChange(blob.id, { x })}
        />
        <MiniRange
          label={`${t("gradient.blobY")} ${index + 1}`}
          value={blob.y}
          onChange={(y) => onChange(blob.id, { y })}
        />
      </div>
    </div>
  );
}

export function GradientWorkspace() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [settings, setSettings] = React.useState<GradientSettings>(() =>
    parseGradient(searchParams),
  );
  const lastSerializedRef = React.useRef(serializeGradient(settings));

  React.useEffect(() => {
    const serialized = serializeGradient(settings);
    if (serialized === lastSerializedRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSearchParams(new URLSearchParams(serialized), { replace: true });
      lastSerializedRef.current = serialized;
    }, 250);

    return () => window.clearTimeout(timer);
  }, [setSearchParams, settings]);

  const updateSettings = (patch: Partial<GradientSettings>) => {
    setSettings((current) => clampGradient({ ...current, ...patch }));
  };

  const updateStop = (id: string, patch: Partial<GradientStop>) => {
    setSettings((current) =>
      clampGradient({
        ...current,
        stops: current.stops.map((stop) =>
          stop.id === id ? { ...stop, ...patch } : stop,
        ),
      }),
    );
  };

  const updateMeshBlob = (id: string, patch: Partial<MeshBlob>) => {
    setSettings((current) =>
      clampGradient({
        ...current,
        meshBlobs: current.meshBlobs.map((blob) =>
          blob.id === id ? { ...blob, ...patch } : blob,
        ),
      }),
    );
  };

  const addStop = () => {
    if (settings.stops.length >= GRADIENT_LIMITS.stops[1]) {
      toast(t("gradient.maxStops"));
      return;
    }

    setSettings((current) => {
      const sorted = [...current.stops].sort(
        (first, second) => first.position - second.position,
      );
      let position = 50;
      let largestGap = -1;
      for (let index = 0; index < sorted.length - 1; index += 1) {
        const gap = sorted[index + 1]!.position - sorted[index]!.position;
        if (gap > largestGap) {
          largestGap = gap;
          position = sorted[index]!.position + gap / 2;
        }
      }

      return clampGradient({
        ...current,
        stops: [...current.stops, createStop("#C89DBA", position)],
      });
    });
  };

  const removeStop = (id: string) => {
    if (settings.stops.length <= GRADIENT_LIMITS.stops[0]) {
      toast(t("gradient.minStops"));
      return;
    }
    setSettings((current) => ({
      ...current,
      stops: current.stops.filter((stop) => stop.id !== id),
    }));
  };

  const applyPreset = (preset: GradientSettings) => {
    setSettings(
      clampGradient({
        ...preset,
        stops: preset.stops.map((stop) =>
          createStop(stop.color, stop.position),
        ),
        meshBlobs: preset.meshBlobs.map((blob) =>
          createMeshBlob(blob.color, blob.x, blob.y),
        ),
      }),
    );
  };

  const reset = () => {
    setSettings(createDefaultGradient());
    toast.success(t("gradient.resetDone"));
  };

  const value = gradientValue(settings);
  const sortedStops = [...settings.stops].sort(
    (first, second) => first.position - second.position,
  );
  const isMesh = settings.type === "mesh";
  const showAngle = settings.type === "linear" || settings.type === "conic";
  const showPosition = settings.type === "radial" || settings.type === "conic";

  return (
    <>
      <section className="container-page py-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-5">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <figure className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <figcaption className="flex flex-col gap-3 border-b border-border/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-fig/30 motion-reduce:animate-none" />
                    <span className="relative inline-flex size-2 rounded-full bg-fig-soft" />
                  </span>
                  <h2 className="text-[13px] font-medium tracking-tight">
                    {t("gradient.preview")}
                  </h2>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {t("gradient.previewMeta")}
                  </span>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  {t(`gradient.${settings.type}`)} ·{" "}
                  {isMesh
                    ? t("gradient.blobsCount", {
                        count: settings.meshBlobs.length,
                      })
                    : t("gradient.stopsCount", {
                        count: settings.stops.length,
                      })}
                </span>
              </figcaption>

              <div
                role="img"
                aria-label={t("gradient.previewAria")}
                className="relative min-h-[430px] overflow-hidden"
                style={{
                  backgroundImage: value,
                  backgroundColor: gradientBackgroundColor(settings),
                }}
              >
                <div className="absolute bottom-4 left-4 rounded-lg bg-[#211820]/90 px-3 py-2 text-[#F4EDE7] shadow-lg">
                  <p className="font-mono text-[9px] uppercase tracking-wider">
                    {t(`gradient.${settings.type}`)}
                  </p>
                  <p className="mt-1 font-mono text-[10px] opacity-80">
                    {isMesh
                      ? `${t("gradient.blobsCount", {
                          count: settings.meshBlobs.length,
                        })} · ${Math.round(settings.meshSize)}%`
                      : settings.type === "radial"
                        ? `${settings.shape} · ${Math.round(settings.posX)}% ${Math.round(settings.posY)}%`
                        : `${Math.round(settings.angle)}deg`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-border/70 px-4 py-3">
                {isMesh ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-2 py-1 font-mono text-[9px] text-muted-foreground">
                      <span
                        className="size-2.5 rounded-full border border-black/10"
                        style={{ backgroundColor: settings.meshBase }}
                        aria-hidden="true"
                      />
                      base
                    </span>
                    {settings.meshBlobs.map((blob, index) => (
                      <span
                        key={blob.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-2 py-1 font-mono text-[9px] text-muted-foreground"
                      >
                        <span
                          className="size-2.5 rounded-full border border-black/10"
                          style={{ backgroundColor: blob.color }}
                          aria-hidden="true"
                        />
                        {index + 1}
                      </span>
                    ))}
                  </>
                ) : (
                  sortedStops.map((stop) => (
                    <span
                      key={stop.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-2 py-1 font-mono text-[9px] text-muted-foreground"
                    >
                      <span
                        className="size-2.5 rounded-full border border-black/10"
                        style={{ backgroundColor: stop.color }}
                        aria-hidden="true"
                      />
                      {Math.round(stop.position)}%
                    </span>
                  ))
                )}
              </div>
            </figure>
          </div>

          <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
              <section className="border-b border-border/70 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-[13px] font-medium tracking-tight">
                    {t("gradient.settings")}
                  </h2>
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    {t("gradient.reset")}
                  </button>
                </div>

                <div className="mt-4">
                  <Label>{t("gradient.type")}</Label>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {GRADIENT_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={settings.type === type}
                        onClick={() => updateSettings({ type })}
                        className={cn(
                          "rounded-md border px-1.5 py-2 text-[9px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                          settings.type === type
                            ? "border-fig/30 bg-fig/[0.06] font-medium text-foreground"
                            : "border-border/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                        )}
                      >
                        {t(TYPE_KEYS[type])}
                      </button>
                    ))}
                  </div>
                </div>

                {settings.type === "radial" ? (
                  <div className="mt-4">
                    <Label>{t("gradient.shape")}</Label>
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {RADIAL_SHAPES.map((shape) => (
                        <button
                          key={shape}
                          type="button"
                          aria-pressed={settings.shape === shape}
                          onClick={() => updateSettings({ shape })}
                          className={cn(
                            "rounded-md border px-2 py-2 text-[9px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                            settings.shape === shape
                              ? "border-fig/30 bg-fig/[0.06] font-medium text-foreground"
                              : "border-border/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                          )}
                        >
                          {t(SHAPE_KEYS[shape])}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {showAngle || showPosition ? (
                  <div className="mt-4 grid grid-cols-2 gap-x-4">
                    {showAngle ? (
                      <div className="col-span-2">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[11px] font-medium text-muted-foreground">
                            {t("gradient.angle")}
                          </span>
                          <span className="font-mono text-[10px] tabular-nums text-foreground">
                            {t("gradient.degrees", {
                              value: Math.round(settings.angle),
                            })}
                          </span>
                        </div>
                        <Slider
                          value={[settings.angle]}
                          min={GRADIENT_LIMITS.angle[0]}
                          max={GRADIENT_LIMITS.angle[1]}
                          step={1}
                          onValueChange={(values) =>
                            updateSettings({
                              angle: values[0] ?? settings.angle,
                            })
                          }
                          thumbLabel={t("gradient.angle")}
                          aria-label={t("gradient.angle")}
                        />
                      </div>
                    ) : null}

                    {showPosition ? (
                      <>
                        <div>
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-[11px] font-medium text-muted-foreground">
                              {t("gradient.positionX")}
                            </span>
                            <span className="font-mono text-[10px] tabular-nums text-foreground">
                              {t("gradient.percent", {
                                value: Math.round(settings.posX),
                              })}
                            </span>
                          </div>
                          <Slider
                            value={[settings.posX]}
                            min={0}
                            max={100}
                            step={1}
                            onValueChange={(values) =>
                              updateSettings({
                                posX: values[0] ?? settings.posX,
                              })
                            }
                            thumbLabel={t("gradient.positionX")}
                            aria-label={t("gradient.positionX")}
                          />
                        </div>
                        <div>
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-[11px] font-medium text-muted-foreground">
                              {t("gradient.positionY")}
                            </span>
                            <span className="font-mono text-[10px] tabular-nums text-foreground">
                              {t("gradient.percent", {
                                value: Math.round(settings.posY),
                              })}
                            </span>
                          </div>
                          <Slider
                            value={[settings.posY]}
                            min={0}
                            max={100}
                            step={1}
                            onValueChange={(values) =>
                              updateSettings({
                                posY: values[0] ?? settings.posY,
                              })
                            }
                            thumbLabel={t("gradient.positionY")}
                            aria-label={t("gradient.positionY")}
                          />
                        </div>
                      </>
                    ) : null}
                  </div>
                ) : null}

                <div className="mt-5">
                  <Label>{t("gradient.presets")}</Label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {GRADIENT_PRESETS.map((preset) => (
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

              {isMesh ? (
                <section className="border-b border-border/70 p-4 sm:p-5">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-[13px] font-medium tracking-tight">
                      {t("gradient.blobs")}
                    </h2>
                    <span className="font-mono text-[9px] text-muted-foreground">
                      {t("gradient.blobsCount", {
                        count: settings.meshBlobs.length,
                      })}
                    </span>
                  </div>

                  <div className="mt-3 space-y-3">
                    <div>
                      <Label>{t("gradient.meshBase")}</Label>
                      <div className="mt-1.5">
                        <ColorEditor
                          label={t("gradient.meshBase")}
                          value={settings.meshBase}
                          onChange={(meshBase) => updateSettings({ meshBase })}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[11px] font-medium text-muted-foreground">
                          {t("gradient.meshSize")}
                        </span>
                        <span className="font-mono text-[10px] tabular-nums text-foreground">
                          {t("gradient.percent", {
                            value: Math.round(settings.meshSize),
                          })}
                        </span>
                      </div>
                      <Slider
                        value={[settings.meshSize]}
                        min={GRADIENT_LIMITS.meshSize[0]}
                        max={GRADIENT_LIMITS.meshSize[1]}
                        step={1}
                        onValueChange={(values) =>
                          updateSettings({
                            meshSize: values[0] ?? settings.meshSize,
                          })
                        }
                        thumbLabel={t("gradient.meshSize")}
                        aria-label={t("gradient.meshSize")}
                      />
                    </div>

                    <div className="space-y-2">
                      {settings.meshBlobs.map((blob, index) => (
                        <MeshBlobRow
                          key={blob.id}
                          blob={blob}
                          index={index}
                          onChange={updateMeshBlob}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="mt-3 font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
                    {t("gradient.urlSynced")}
                  </p>
                </section>
              ) : (
                <section className="border-b border-border/70 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <h2 className="text-[13px] font-medium tracking-tight">
                        {t("gradient.stops")}
                      </h2>
                      <span className="font-mono text-[9px] text-muted-foreground">
                        {t("gradient.stopsCount", {
                          count: settings.stops.length,
                        })}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={addStop}
                      disabled={
                        settings.stops.length >= GRADIENT_LIMITS.stops[1]
                      }
                      title={t("gradient.maxStops")}
                      className="inline-flex items-center gap-1 rounded-md border border-border/80 px-2 py-1 text-[9px] text-muted-foreground transition-colors hover:border-fig/25 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="size-3" aria-hidden="true" />
                      {t("gradient.addStop")}
                    </button>
                  </div>

                  <div className="mt-3 space-y-2">
                    {settings.stops.map((stop, index) => (
                      <StopRow
                        key={stop.id}
                        stop={stop}
                        index={index}
                        canRemove={
                          settings.stops.length > GRADIENT_LIMITS.stops[0]
                        }
                        onChange={updateStop}
                        onRemove={removeStop}
                      />
                    ))}
                  </div>
                  <p className="mt-3 font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
                    {t("gradient.urlSynced")}
                  </p>
                </section>
              )}
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <CodePanel
              title={t("gradient.codeTitle")}
              formats={
                isMesh
                  ? [
                      {
                        id: "css",
                        label: t("gradient.css"),
                        code: generateGradientCss(settings),
                        note: "background",
                      },
                      {
                        id: "inline",
                        label: t("gradient.inline"),
                        code: generateGradientInline(settings),
                        note: "style",
                      },
                    ]
                  : [
                      {
                        id: "css",
                        label: t("gradient.css"),
                        code: generateGradientCss(settings),
                        note: "background-image",
                      },
                      {
                        id: "tailwind",
                        label: t("gradient.tailwind"),
                        code: generateGradientTailwind(settings),
                        note: "bg-[…]",
                      },
                    ]
              }
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("gradient.urlSynced")}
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
            <p className="eyebrow">{t("gradient.tipsEyebrow")}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Gradient
            </p>
          </div>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.03] tracking-tighter">
              {t("gradient.tipsTitle")}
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
                    {t(`gradient.${titleKey}`)}
                  </h3>
                  <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                    {t(`gradient.${textKey}`)}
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
