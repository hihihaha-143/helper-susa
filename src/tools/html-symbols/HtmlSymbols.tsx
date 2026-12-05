import * as React from "react";
import { Sigma } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/hooks/use-page-meta";
import { ToolHeader } from "@/components/tool-header";
import { ToolWorkspaceSkeleton } from "@/components/tool-skeleton";

const SymbolsWorkspace = React.lazy(() =>
  import("@/tools/html-symbols/SymbolsWorkspace").then((module) => ({
    default: module.SymbolsWorkspace,
  })),
);

export function HtmlSymbols() {
  const { t } = useTranslation();

  usePageMeta({
    title: `susa~ — ${t("htmlSymbols.metaTitle")}`,
    description: t("htmlSymbols.metaDescription"),
  });

  return (
    <>
      <ToolHeader
        toolId="html-symbols"
        eyebrow={t("htmlSymbols.eyebrow")}
        title={t("htmlSymbols.title")}
        lede={t("htmlSymbols.lede")}
        icon={Sigma}
        version="v1.0"
      />
      <React.Suspense fallback={<ToolWorkspaceSkeleton />}>
        <SymbolsWorkspace />
      </React.Suspense>
    </>
  );
}
