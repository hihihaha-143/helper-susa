import * as React from "react";
import type { CopyIconHandle } from "lucide-animated";
import { CopyIcon } from "lucide-animated";
import { useReducedMotion } from "framer-motion";
import { ChevronRight, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import { getCategory, getTool, localize } from "@/config/tools.config";
import { usePageMeta } from "@/hooks/use-page-meta";
import {
  ShadowPreview,
  type PreviewSurface,
} from "@/tools/shadow/shadow-preview";
import {
  MAX_LAYERS,
  PRESETS,
  createDefaultLayers,
  createPresetLayers,
  nextLayerId,
  parseLayers,
  serializeLayers,
  serializePresetLayers,
  type ShadowLayer,
  type ShadowLayerDraft,
  type ShadowPreset,
} from "@/tools/shadow/shadow-data";
import { copyToClipboard } from "@/lib/utils";

const ShadowControls = React.lazy(() =>
  import("@/tools/shadow/shadow-controls").then((module) => ({
    default: module.ShadowControls,
  })),
);

const ShadowCode = React.lazy(() =>
  import("@/tools/shadow/shadow-code").then((module) => ({
    default: module.ShadowCode,
  })),
);

function WorkspaceSkeleton({
  className,
  lines = 4,
}: {
  className: string;
  lines?: number;
}) {
  const { t } = useTranslation();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-pulse rounded-2xl border border-border/80 bg-card p-4 shadow-card motion-reduce:animate-none sm:p-5 ${className}`}
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div aria-hidden="true" className="space-y-4">
        <div className="h-3 w-24 rounded-full bg-muted-foreground/15" />
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-[68px] rounded-lg border border-border/60 bg-muted/40"
            />
          ))}
        </div>
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className="h-8 rounded-md bg-muted/40"
            style={{ width: `${92 - index * 9}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export function ShadowGenerator() {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const tool = getTool("shadow");
  const category = tool ? getCategory(tool.categoryId) : undefined;
  const [layers, setLayers] = React.useState<ShadowLayer[]>(
    () => parseLayers(searchParams.get("s")) ?? createDefaultLayers(),
  );
  const [activeId, setActiveId] = React.useState<string>(
    () => layers[0]?.id ?? "",
  );
  const [surface, setSurface] = React.useState<PreviewSurface>("light");
  const copyIconRef = React.useRef<CopyIconHandle>(null);
  const shouldReduceMotion = useReducedMotion();
  const lastSerializedLayers = React.useRef(serializeLayers(layers));

  usePageMeta({
    title: `susa~ — ${t("shadow.metaTitle")}`,
    description: t("shadow.metaDescription"),
  });

  React.useEffect(() => {
    const serialized = serializeLayers(layers);
    if (serialized === lastSerializedLayers.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          next.set("s", serialized);
          return next;
        },
        { replace: true },
      );
      lastSerializedLayers.current = serialized;
    }, 250);

    return () => window.clearTimeout(timer);
  }, [layers, setSearchParams]);

  const activeLayer =
    layers.find((layer) => layer.id === activeId) ?? layers[0];

  const activePresetId =
    PRESETS.find(
      (preset) =>
        serializePresetLayers(preset.layers) === serializeLayers(layers),
    )?.id ?? null;

  const updateLayer = (patch: Partial<ShadowLayerDraft>) => {
    setLayers((current) =>
      current.map((layer) =>
        layer.id === activeId ? { ...layer, ...patch } : layer,
      ),
    );
  };

  const applyPreset = (preset: ShadowPreset) => {
    const nextLayers = createPresetLayers(preset);
    setLayers(nextLayers);
    setActiveId(nextLayers[0]?.id ?? "");
  };

  const addLayer = () => {
    if (layers.length >= MAX_LAYERS) {
      toast(t("shadow.maxLayers"));
      return;
    }

    if (!activeLayer) {
      return;
    }

    const newLayer: ShadowLayer = {
      ...activeLayer,
      id: nextLayerId(),
      y: Math.min(activeLayer.y + 4, 64),
    };
    setLayers((current) => [...current, newLayer]);
    setActiveId(newLayer.id);
    toast.success(t("shadow.layerAdded"));
  };

  const removeLayer = () => {
    if (layers.length <= 1) {
      toast(t("shadow.minLayers"));
      return;
    }

    const index = layers.findIndex((layer) => layer.id === activeId);
    const remaining = layers.filter((layer) => layer.id !== activeId);
    const nextActive =
      remaining[Math.max(0, index - 1)]?.id ?? remaining[0]?.id ?? "";

    setLayers(remaining);
    setActiveId(nextActive);
    toast.success(t("shadow.layerRemoved"));
  };

  const resetLayers = () => {
    const nextLayers = createDefaultLayers();
    setLayers(nextLayers);
    setActiveId(nextLayers[0]?.id ?? "");
    toast.success(t("shadow.resetDone"));
  };

  const copyShareLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("s", serializeLayers(layers));
    const copied = await copyToClipboard(url.toString());
    if (copied) {
      toast.success(t("shadow.shareCopied"));
    } else {
      toast.error(t("shadow.copyFailed"));
    }
  };

  if (!tool || !category || !activeLayer) {
    return null;
  }

  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div aria-hidden="true" className="hero-canvas absolute inset-0" />
        <div className="container-page relative pb-10 pt-8 sm:pb-12 sm:pt-10">
          <nav aria-label={t("common.breadcrumb")}>
            <ol className="flex flex-wrap items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
              <li>
                <Link
                  to="/"
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {t("common.home")}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3" />
              </li>
              <li>
                <Link
                  to={`/category/${category.id}`}
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {localize(category.title, i18n.language)}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3" />
              </li>
              <li aria-current="page" className="text-foreground">
                {localize(tool.name, i18n.language)}
              </li>
            </ol>
          </nav>

          <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/60 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                  <Sparkles
                    className="size-3 text-fig-soft"
                    aria-hidden="true"
                  />
                  {t("shadow.eyebrow")}
                </span>
                {tool.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border/70 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h1 className="mt-5 text-balance text-[clamp(2.5rem,6vw,4.6rem)] font-medium leading-[0.95] tracking-tighter">
                {t("shadow.title")}
              </h1>
              <p className="mt-4 max-w-[58ch] text-pretty text-[14px] leading-7 text-muted-foreground sm:text-[15px]">
                {t("shadow.lede")}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start lg:self-auto">
              <span className="rounded-full border border-border/80 bg-card/60 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                v1.0
              </span>
              <button
                type="button"
                onClick={() => void copyShareLink()}
                onMouseEnter={() => {
                  if (!shouldReduceMotion)
                    copyIconRef.current?.startAnimation();
                }}
                onMouseLeave={() => copyIconRef.current?.stopAnimation()}
                onFocus={() => {
                  if (!shouldReduceMotion)
                    copyIconRef.current?.startAnimation();
                }}
                onBlur={() => copyIconRef.current?.stopAnimation()}
                className="group inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-[11px] font-medium transition-[border-color,background-color,transform] hover:-translate-y-0.5 hover:border-fig/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <CopyIcon
                  ref={copyIconRef}
                  size={14}
                  aria-hidden="true"
                  animateOnHover={!shouldReduceMotion}
                  className="text-muted-foreground"
                />
                {t("shadow.share")}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-5">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <ShadowPreview
              layers={layers}
              surface={surface}
              onSurfaceChange={setSurface}
            />
          </div>

          <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="no-scrollbar lg:sticky lg:top-[84px] lg:max-h-[calc(100dvh-102px)] lg:overflow-y-auto lg:overscroll-contain lg:pb-1">
              <React.Suspense
                fallback={
                  <WorkspaceSkeleton className="min-h-[680px] lg:min-h-[640px]" />
                }
              >
                <ShadowControls
                  layers={layers}
                  activeLayer={activeLayer}
                  activePresetId={activePresetId}
                  onSelectLayer={setActiveId}
                  onUpdateLayer={updateLayer}
                  onAddLayer={addLayer}
                  onRemoveLayer={removeLayer}
                  onApplyPreset={applyPreset}
                  onReset={resetLayers}
                />
              </React.Suspense>
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <React.Suspense
              fallback={
                <WorkspaceSkeleton className="min-h-[260px]" lines={3} />
              }
            >
              <ShadowCode layers={layers} />
            </React.Suspense>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-5 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono uppercase tracking-wider">
            {t("shadow.urlSynced")}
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
    </>
  );
}
