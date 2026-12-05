import * as React from "react";
import { Triangle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/hooks/use-page-meta";
import { ToolHeader } from "@/components/tool-header";
import { ToolWorkspaceSkeleton } from "@/components/tool-skeleton";

const TriangleWorkspace = React.lazy(() =>
  import("@/tools/triangle/TriangleWorkspace").then((module) => ({
    default: module.TriangleWorkspace,
  })),
);

export function TriangleGenerator() {
  const { t } = useTranslation();

  usePageMeta({
    title: `susa~ — ${t("triangle.metaTitle")}`,
    description: t("triangle.metaDescription"),
  });

  return (
    <>
      <ToolHeader
        toolId="triangle"
        eyebrow={t("triangle.eyebrow")}
        title={t("triangle.title")}
        lede={t("triangle.lede")}
        icon={Triangle}
        version="v1.0"
      />
      <React.Suspense fallback={<ToolWorkspaceSkeleton />}>
        <TriangleWorkspace />
      </React.Suspense>
    </>
  );
}
