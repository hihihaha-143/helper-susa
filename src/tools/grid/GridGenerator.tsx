import * as React from "react";
import { LayoutGrid } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/hooks/use-page-meta";
import { ToolHeader } from "@/components/tool-header";
import { ToolWorkspaceSkeleton } from "@/components/tool-skeleton";

const GridWorkspace = React.lazy(() =>
  import("@/tools/grid/GridWorkspace").then((module) => ({
    default: module.GridWorkspace,
  })),
);

export function GridGenerator() {
  const { t } = useTranslation();

  usePageMeta({
    title: `susa~ — ${t("grid.metaTitle")}`,
    description: t("grid.metaDescription"),
  });

  return (
    <>
      <ToolHeader
        toolId="grid"
        eyebrow={t("grid.eyebrow")}
        title={t("grid.title")}
        lede={t("grid.lede")}
        icon={LayoutGrid}
        version="v1.0"
      />
      <React.Suspense fallback={<ToolWorkspaceSkeleton />}>
        <GridWorkspace />
      </React.Suspense>
    </>
  );
}
