import { Grid3X3, Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { layersToCssValue, type ShadowLayer } from "@/tools/shadow/shadow-data";
import { cn } from "@/lib/utils";

export type PreviewSurface = "light" | "dark" | "grid";

interface ShadowPreviewProps {
  layers: ShadowLayer[];
  surface: PreviewSurface;
  onSurfaceChange: (surface: PreviewSurface) => void;
}

const surfaces: Record<
  PreviewSurface,
  {
    stage: string;
    card: string;
    body: string;
    meta: string;
    divider: string;
    label: string;
  }
> = {
  light: {
    stage: "preview-surface-light",
    card: "bg-[#FCFAF7] text-[#261B24] ring-1 ring-[#3B1F3A]/[0.08]",
    body: "text-[#6A5D66]",
    meta: "text-[#6A5D66]",
    divider: "border-[#3B1F3A]/10",
    label: "text-[#3B1F3A]/75",
  },
  dark: {
    stage: "preview-surface-dark",
    card: "bg-[#251B24] text-[#F4EDE7] ring-1 ring-white/10",
    body: "text-[#B2A4AE]",
    meta: "text-[#B2A4AE]",
    divider: "border-white/10",
    label: "text-white/50",
  },
  grid: {
    stage: "preview-surface-grid",
    card: "bg-[#FCFAF7] text-[#261B24] ring-1 ring-[#3B1F3A]/[0.08]",
    body: "text-[#6A5D66]",
    meta: "text-[#6A5D66]",
    divider: "border-[#3B1F3A]/10",
    label: "text-[#3B1F3A]/75",
  },
};

const surfaceOptions = [
  { value: "light" as const, labelKey: "shadow.surfaceLight", icon: Sun },
  { value: "dark" as const, labelKey: "shadow.surfaceDark", icon: Moon },
  { value: "grid" as const, labelKey: "shadow.surfaceGrid", icon: Grid3X3 },
];

export function ShadowPreview({
  layers,
  surface,
  onSurfaceChange,
}: ShadowPreviewProps) {
  const { t } = useTranslation();
  const activeSurface = surfaces[surface];
  const boxShadow = layersToCssValue(layers);
  const surfaceLabel =
    surfaceOptions.find((option) => option.value === surface)?.labelKey ??
    "shadow.surfaceLight";

  return (
    <figure className="overflow-hidden rounded-2xl border border-border/85 bg-card shadow-card">
      <figcaption className="flex flex-col gap-3 border-b border-border/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-fig/30 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-fig-soft" />
          </span>
          <h2 className="text-[13px] font-medium tracking-tight">
            {t("shadow.preview")}
          </h2>
          <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            {t("shadow.layersCount", { count: layers.length })}
          </span>
        </div>

        <div
          role="group"
          aria-label={t("shadow.surfaceLabel")}
          className="inline-flex items-center self-start rounded-full border border-border/80 bg-background/60 p-0.5 sm:self-auto"
        >
          {surfaceOptions.map((option) => {
            const Icon = option.icon;
            const active = surface === option.value;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onSurfaceChange(option.value)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  active
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-3" aria-hidden="true" />
                {t(option.labelKey)}
              </button>
            );
          })}
        </div>
      </figcaption>

      <div
        role="img"
        aria-label={t("shadow.previewAria")}
        className={cn(
          "relative flex min-h-[390px] items-center justify-center overflow-hidden px-6 py-12 sm:min-h-[440px]",
          activeSurface.stage,
        )}
      >
        <div className="relative w-full max-w-[315px]">
          <div
            className={cn(
              "relative z-10 rounded-[20px] p-6 transition-shadow duration-150 sm:p-7",
              activeSurface.card,
            )}
            style={{ boxShadow }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p
                  className={cn(
                    "font-mono text-[8px] uppercase tracking-[0.16em]",
                    activeSurface.body,
                  )}
                >
                  surface / 01
                </p>
                <p className="mt-2 text-[24px] font-semibold tracking-[-0.07em]">
                  {t("shadow.previewCardTitle")}
                </p>
              </div>
              <span
                className={cn(
                  "grid size-8 place-items-center rounded-full border",
                  activeSurface.divider,
                )}
              >
                <span className="size-2.5 rounded-full bg-fig-soft" />
              </span>
            </div>

            <p
              className={cn(
                "mt-9 max-w-[24ch] text-[12.5px] leading-5",
                activeSurface.body,
              )}
            >
              {t("shadow.previewCardBody")}
            </p>

            <div
              className={cn(
                "mt-7 flex items-center justify-between border-t pt-4",
                activeSurface.divider,
              )}
            >
              <span
                className={cn(
                  "font-mono text-[8px] uppercase tracking-[0.14em]",
                  activeSurface.meta,
                )}
              >
                {t("shadow.previewCardMeta")}
              </span>
              <span className="flex items-center gap-1">
                <span className="size-1 rounded-full bg-current opacity-30" />
                <span className="size-1 rounded-full bg-current opacity-50" />
                <span className="size-1 rounded-full bg-current opacity-80" />
              </span>
            </div>
          </div>
        </div>

        <p
          className={cn(
            "absolute bottom-4 left-5 font-mono text-[8px] uppercase tracking-[0.16em]",
            activeSurface.label,
          )}
        >
          {t("shadow.surface")}: {t(surfaceLabel)}
        </p>
        <p
          className={cn(
            "absolute bottom-4 right-5 font-mono text-[8px] uppercase tracking-[0.16em]",
            activeSurface.label,
          )}
        >
          {t("shadow.preview")}
        </p>
      </div>
    </figure>
  );
}
