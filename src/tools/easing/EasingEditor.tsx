import * as React from "react";
import { Orbit } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/hooks/use-page-meta";
import { ToolHeader } from "@/components/tool-header";
import { ToolWorkspaceSkeleton } from "@/components/tool-skeleton";

const EasingWorkspace = React.lazy(() =>
  import("@/tools/easing/EasingWorkspace").then((module) => ({
    default: module.EasingWorkspace,
  })),
);

export function EasingEditor() {
  const { t } = useTranslation();

  usePageMeta({
    title: `susa~ — ${t("easing.metaTitle")}`,
    description: t("easing.metaDescription"),
  });

  return (
    <>
      <ToolHeader
        toolId="easing"
        eyebrow={t("easing.eyebrow")}
        title={t("easing.title")}
        lede={t("easing.lede")}
        icon={Orbit}
        version="v1.0"
      />
      <React.Suspense fallback={<ToolWorkspaceSkeleton />}>
        <EasingWorkspace />
      </React.Suspense>
    </>
  );
}
