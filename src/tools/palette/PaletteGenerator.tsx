import * as React from "react";
import { Palette } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/hooks/use-page-meta";
import { ToolHeader } from "@/components/tool-header";
import { ToolWorkspaceSkeleton } from "@/components/tool-skeleton";

const PaletteWorkspace = React.lazy(() =>
  import("@/tools/palette/PaletteWorkspace").then((module) => ({
    default: module.PaletteWorkspace,
  })),
);

export function PaletteGenerator() {
  const { t } = useTranslation();

  usePageMeta({
    title: `susa~ — ${t("palette.metaTitle")}`,
    description: t("palette.metaDescription"),
  });

  return (
    <>
      <ToolHeader
        toolId="palette"
        eyebrow={t("palette.eyebrow")}
        title={t("palette.title")}
        lede={t("palette.lede")}
        icon={Palette}
        version="v1.0"
      />
      <React.Suspense fallback={<ToolWorkspaceSkeleton />}>
        <PaletteWorkspace />
      </React.Suspense>
    </>
  );
}
