import * as React from "react";
import { Database } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/hooks/use-page-meta";
import { ToolHeader } from "@/components/tool-header";
import { ToolWorkspaceSkeleton } from "@/components/tool-skeleton";

const FakeDataWorkspace = React.lazy(() =>
  import("@/tools/fake-data/FakeDataWorkspace").then((module) => ({
    default: module.FakeDataWorkspace,
  })),
);

export function FakeDataGenerator() {
  const { t } = useTranslation();

  usePageMeta({
    title: `susa~ — ${t("fake.metaTitle")}`,
    description: t("fake.metaDescription"),
  });

  return (
    <>
      <ToolHeader
        toolId="fake-data"
        eyebrow={t("fake.eyebrow")}
        title={t("fake.title")}
        lede={t("fake.lede")}
        icon={Database}
        version="v1.0"
      />
      <React.Suspense fallback={<ToolWorkspaceSkeleton />}>
        <FakeDataWorkspace />
      </React.Suspense>
    </>
  );
}
