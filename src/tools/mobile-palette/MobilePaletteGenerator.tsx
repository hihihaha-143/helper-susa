import * as React from "react";
import { Smartphone } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/hooks/use-page-meta";
import { ToolHeader } from "@/components/tool-header";
import { ToolWorkspaceSkeleton } from "@/components/tool-skeleton";

const MobilePaletteWorkspace = React.lazy(() =>
  import("@/tools/mobile-palette/MobilePaletteWorkspace").then((module) => ({
    default: module.MobilePaletteWorkspace,
  })),
);

export function MobilePaletteGenerator() {
  const { t } = useTranslation();

  usePageMeta({
    title: `susa~ — ${t("mobilePalette.metaTitle")}`,
    description: t("mobilePalette.metaDescription"),
  });

  return (
    <>
      <ToolHeader
        toolId="mobile-palette"
        eyebrow={t("mobilePalette.eyebrow")}
        title={t("mobilePalette.title")}
        lede={t("mobilePalette.lede")}
        icon={Smartphone}
        version="v1.0"
      />
      <React.Suspense fallback={<ToolWorkspaceSkeleton />}>
        <MobilePaletteWorkspace />
      </React.Suspense>
    </>
  );
}
