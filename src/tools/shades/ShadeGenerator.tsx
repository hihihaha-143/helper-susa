import * as React from "react";
import { Palette } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/hooks/use-page-meta";
import { ToolHeader } from "@/components/tool-header";
import { ToolWorkspaceSkeleton } from "@/components/tool-skeleton";

const ShadeWorkspace = React.lazy(() =>
  import("@/tools/shades/ShadeWorkspace").then((module) => ({
    default: module.ShadeWorkspace,
  })),
);

export function ShadeGenerator() {
  const { t } = useTranslation();

  usePageMeta({
    title: `susa~ — ${t("shades.metaTitle")}`,
    description: t("shades.metaDescription"),
  });

  return (
    <>
      <ToolHeader
        toolId="shades"
        eyebrow={t("shades.eyebrow")}
        title={t("shades.title")}
        lede={t("shades.lede")}
        icon={Palette}
        version="v1.0"
      />
      <React.Suspense fallback={<ToolWorkspaceSkeleton />}>
        <ShadeWorkspace />
      </React.Suspense>
    </>
  );
}
