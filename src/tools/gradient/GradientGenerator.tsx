import * as React from "react";
import { Blend } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/hooks/use-page-meta";
import { ToolHeader } from "@/components/tool-header";
import { ToolWorkspaceSkeleton } from "@/components/tool-skeleton";

const GradientWorkspace = React.lazy(() =>
  import("@/tools/gradient/GradientWorkspace").then((module) => ({
    default: module.GradientWorkspace,
  })),
);

export function GradientGenerator() {
  const { t } = useTranslation();

  usePageMeta({
    title: `susa~ — ${t("gradient.metaTitle")}`,
    description: t("gradient.metaDescription"),
  });

  return (
    <>
      <ToolHeader
        toolId="gradient"
        eyebrow={t("gradient.eyebrow")}
        title={t("gradient.title")}
        lede={t("gradient.lede")}
        icon={Blend}
        version="v1.0"
      />
      <React.Suspense fallback={<ToolWorkspaceSkeleton />}>
        <GradientWorkspace />
      </React.Suspense>
    </>
  );
}
