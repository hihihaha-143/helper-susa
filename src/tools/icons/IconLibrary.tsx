import * as React from "react";
import { Shapes } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/hooks/use-page-meta";
import { ToolHeader } from "@/components/tool-header";
import { ToolWorkspaceSkeleton } from "@/components/tool-skeleton";

const IconWorkspace = React.lazy(() =>
  import("@/tools/icons/IconWorkspace").then((module) => ({
    default: module.IconWorkspace,
  })),
);

export function IconLibrary() {
  const { t } = useTranslation();

  usePageMeta({
    title: `susa~ — ${t("icons.metaTitle")}`,
    description: t("icons.metaDescription"),
  });

  return (
    <>
      <ToolHeader
        toolId="icons"
        eyebrow={t("icons.eyebrow")}
        title={t("icons.title")}
        lede={t("icons.lede")}
        icon={Shapes}
        version="v1.0"
      />
      <React.Suspense fallback={<ToolWorkspaceSkeleton />}>
        <IconWorkspace />
      </React.Suspense>
    </>
  );
}
