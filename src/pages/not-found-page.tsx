import { useTranslation } from "react-i18next";
import { NotFoundContent } from "@/components/not-found-content";
import { usePageMeta } from "@/hooks/use-page-meta";

export function NotFoundPage() {
  const { t } = useTranslation();

  usePageMeta({
    title: `susa~ — ${t("notFound.metaTitle")}`,
    noIndex: true,
  });

  return <NotFoundContent />;
}
