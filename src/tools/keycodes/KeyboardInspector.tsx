import * as React from "react";
import { Keyboard } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/hooks/use-page-meta";
import { ToolHeader } from "@/components/tool-header";
import { ToolWorkspaceSkeleton } from "@/components/tool-skeleton";

const KeyboardWorkspace = React.lazy(() =>
  import("@/tools/keycodes/KeyboardWorkspace").then((module) => ({
    default: module.KeyboardWorkspace,
  })),
);

export function KeyboardInspector() {
  const { t } = useTranslation();

  usePageMeta({
    title: `susa~ — ${t("keycodes.metaTitle")}`,
    description: t("keycodes.metaDescription"),
  });

  return (
    <>
      <ToolHeader
        toolId="keycodes"
        eyebrow={t("keycodes.eyebrow")}
        title={t("keycodes.title")}
        lede={t("keycodes.lede")}
        icon={Keyboard}
        version="v1.0"
      />
      <React.Suspense fallback={<ToolWorkspaceSkeleton />}>
        <KeyboardWorkspace />
      </React.Suspense>
    </>
  );
}
