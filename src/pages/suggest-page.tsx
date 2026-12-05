import * as React from "react";
import type { CheckIconHandle } from "lucide-animated";
import { CheckIcon } from "lucide-animated";
import {
  ArrowUpRight,
  LoaderCircle,
  MessageCircle,
  Sparkles,
  Wrench,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { usePageMeta } from "@/hooks/use-page-meta";
import { cn } from "@/lib/utils";

type FormStatus = "idle" | "sending" | "success" | "github" | "error";
type FieldName = "email" | "title" | "details";
type FormErrors = Partial<Record<FieldName, string>>;

interface FormValues {
  name: string;
  email: string;
  kind: "tool" | "improvement" | "other";
  title: string;
  details: string;
  botField: string;
}

const initialValues: FormValues = {
  name: "",
  email: "",
  kind: "tool",
  title: "",
  details: "",
  botField: "",
};

const ISSUES_URL = "https://github.com/hihihaha-143/helper-susa/issues/new";

const kinds = [
  { value: "tool", labelKey: "suggest.kindTool", icon: Sparkles },
  { value: "improvement", labelKey: "suggest.kindImprovement", icon: Wrench },
  { value: "other", labelKey: "suggest.kindOther", icon: MessageCircle },
] as const;

export function SuggestPage() {
  const { t } = useTranslation();
  const [values, setValues] = React.useState<FormValues>(initialValues);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [status, setStatus] = React.useState<FormStatus>("idle");
  const [issueUrl, setIssueUrl] = React.useState("");
  const successRef = React.useRef<HTMLDivElement>(null);
  const checkRef = React.useRef<CheckIconHandle>(null);
  const isGithubPages = window.location.hostname.endsWith(".github.io");

  usePageMeta({
    title: `susa~ — ${t("suggest.metaTitle")}`,
    description: t("suggest.metaDescription"),
  });

  React.useEffect(() => {
    if (status === "success" || status === "github") {
      successRef.current?.focus();
      checkRef.current?.startAnimation();
    }
  }, [status]);

  const updateValue = <K extends keyof FormValues>(
    key: K,
    value: FormValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (key in errors) {
      setErrors((current) => ({ ...current, [key]: undefined }));
    }
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!values.title.trim()) {
      nextErrors.title = t("suggest.required");
    } else if (values.title.trim().length > 120) {
      nextErrors.title = t("suggest.tooLong");
    }

    if (!values.details.trim()) {
      nextErrors.details = t("suggest.required");
    } else if (values.details.trim().length > 1200) {
      nextErrors.details = t("suggest.tooLong");
    }

    if (
      values.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())
    ) {
      nextErrors.email = t("suggest.invalidEmail");
    }

    return nextErrors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (values.botField) {
      setStatus("success");
      return;
    }

    const nextErrors = validate();
    setErrors(nextErrors);

    const firstError = Object.keys(nextErrors)[0] as FieldName | undefined;
    if (firstError) {
      document.getElementById(`idea-${firstError}`)?.focus();
      return;
    }

    if (isGithubPages) {
      const issue = new URL(ISSUES_URL);
      issue.searchParams.set(
        "title",
        `[${values.kind}] ${values.title.trim()}`,
      );
      issue.searchParams.set(
        "body",
        [
          values.details.trim(),
          "",
          values.name.trim()
            ? `${t("suggest.name")}: ${values.name.trim()}`
            : "",
          values.email.trim()
            ? `${t("suggest.email")}: ${values.email.trim()}`
            : "",
        ]
          .filter(Boolean)
          .join("\n"),
      );
      const href = issue.toString();
      setIssueUrl(href);
      window.open(href, "_blank", "noopener,noreferrer");
      setStatus("github");
      return;
    }

    setStatus("sending");

    try {
      // Netlify Forms only processes submissions on a deployed site. Keep the
      // full flow testable locally without pretending a request succeeded.
      if (import.meta.env.DEV) {
        await new Promise((resolve) => window.setTimeout(resolve, 450));
        setStatus("success");
        return;
      }

      const body = new URLSearchParams({
        "form-name": "suggest",
        name: values.name.trim(),
        email: values.email.trim(),
        kind: values.kind,
        title: values.title.trim(),
        details: values.details.trim(),
        "bot-field": values.botField,
      });

      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });

      if (!response.ok) {
        throw new Error(`Form request failed with ${response.status}`);
      }

      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  const resetForm = () => {
    setValues(initialValues);
    setErrors({});
    setIssueUrl("");
    setStatus("idle");
    window.requestAnimationFrame(() => {
      document.getElementById("idea-title")?.focus();
    });
  };

  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="hero-canvas absolute inset-0" />
      <div className="container-page relative py-14 sm:py-20">
        <div className="max-w-3xl">
          <p className="eyebrow">{t("suggest.eyebrow")}</p>
          <h1 className="mt-5 text-balance text-[clamp(2.6rem,6.4vw,5.2rem)] font-medium leading-[0.94] tracking-tighter">
            {t("suggest.title")}
          </h1>
          <p className="mt-6 max-w-[56ch] text-pretty text-[15px] leading-7 text-muted-foreground">
            {t("suggest.lede")}
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-card sm:p-8">
            {status === "success" || status === "github" ? (
              <div
                ref={successRef}
                tabIndex={-1}
                role="status"
                className="flex min-h-[420px] flex-col items-start justify-center focus:outline-none"
              >
                <span className="grid size-12 place-items-center rounded-full bg-emerald-700/[0.08] text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300">
                  <CheckIcon
                    ref={checkRef}
                    size={24}
                    aria-hidden="true"
                    animateOnHover={false}
                  />
                </span>
                <h2 className="mt-6 text-2xl font-medium tracking-tight">
                  {status === "github"
                    ? t("suggest.githubSuccessTitle")
                    : t("suggest.successTitle")}
                </h2>
                <p className="mt-3 max-w-[40ch] text-[14px] leading-6 text-muted-foreground">
                  {status === "github"
                    ? t("suggest.githubSuccessText")
                    : t("suggest.successText")}
                </p>
                {status === "github" && issueUrl ? (
                  <Button asChild variant="outline" className="mt-7">
                    <a href={issueUrl} target="_blank" rel="noreferrer">
                      {t("suggest.githubOpen")}
                    </a>
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                  className={status === "github" ? "mt-3" : "mt-7"}
                >
                  {t("suggest.again")}
                </Button>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-6 border-b border-border/60 pb-6">
                  <div>
                    <p className="eyebrow">{t("suggest.formEyebrow")}</p>
                    <h2 className="mt-2 text-2xl font-medium tracking-tight">
                      {t("suggest.formTitle")}
                    </h2>
                  </div>
                  <span className="hidden rounded-full border border-border/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground sm:inline-block">
                    {isGithubPages ? "github issues" : "netlify forms"}
                  </span>
                </div>

                {status === "error" ? (
                  <div
                    role="alert"
                    className="mt-6 rounded-lg border border-destructive/30 bg-destructive/[0.06] px-4 py-3"
                  >
                    <p className="text-[13px] font-medium text-destructive">
                      {t("suggest.errorTitle")}
                    </p>
                    <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
                      {t("suggest.errorText")}
                    </p>
                  </div>
                ) : null}

                <form
                  name="suggest"
                  method="POST"
                  data-netlify="true"
                  onSubmit={(event) => void handleSubmit(event)}
                  noValidate
                  className="mt-6 space-y-6"
                >
                  <input type="hidden" name="form-name" value="suggest" />
                  <p
                    className="absolute -left-[9999px] h-px w-px overflow-hidden"
                    aria-hidden="true"
                  >
                    <Label htmlFor="idea-bot-field">
                      {t("suggest.honeypot")}
                    </Label>
                    <input
                      id="idea-bot-field"
                      name="bot-field"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values.botField}
                      onChange={(event) =>
                        updateValue("botField", event.target.value)
                      }
                    />
                  </p>

                  <fieldset>
                    <legend className="mb-3 text-[13px] font-medium">
                      {t("suggest.kind")}
                    </legend>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {kinds.map((kind) => {
                        const KindIcon = kind.icon;
                        const checked = values.kind === kind.value;
                        return (
                          <label
                            key={kind.value}
                            className={cn(
                              "group relative flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-3 text-[12.5px] font-medium transition-colors",
                              checked
                                ? "border-fig/30 bg-fig/[0.05] text-foreground"
                                : "border-border bg-background/40 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                            )}
                          >
                            <input
                              type="radio"
                              name="kind"
                              value={kind.value}
                              checked={checked}
                              onChange={() => updateValue("kind", kind.value)}
                              className="sr-only"
                            />
                            <span
                              className={cn(
                                "grid size-6 place-items-center rounded-full",
                                checked
                                  ? "bg-fig text-fig-foreground"
                                  : "bg-muted text-muted-foreground",
                              )}
                            >
                              <KindIcon
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            </span>
                            {t(kind.labelKey)}
                            <span className="absolute inset-0 rounded-lg peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-card" />
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between">
                        <Label htmlFor="idea-name">{t("suggest.name")}</Label>
                        <span className="text-[10px] text-muted-foreground">
                          {t("suggest.optional")}
                        </span>
                      </div>
                      <Input
                        id="idea-name"
                        name="name"
                        autoComplete="name"
                        maxLength={80}
                        value={values.name}
                        onChange={(event) =>
                          updateValue("name", event.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <Label htmlFor="idea-email">{t("suggest.email")}</Label>
                        <span className="text-right text-[10px] text-muted-foreground">
                          {t("suggest.emailHint")}
                        </span>
                      </div>
                      <Input
                        id="idea-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        maxLength={254}
                        value={values.email}
                        onChange={(event) =>
                          updateValue("email", event.target.value)
                        }
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? "idea-email-error" : undefined
                        }
                      />
                      {errors.email ? (
                        <p
                          id="idea-email-error"
                          className="text-[11px] text-destructive"
                        >
                          {errors.email}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="idea-title">
                      {t("suggest.titleLabel")}
                      <span
                        className="ml-1 text-destructive"
                        aria-hidden="true"
                      >
                        *
                      </span>
                    </Label>
                    <Input
                      id="idea-title"
                      name="title"
                      required
                      maxLength={120}
                      placeholder={t("suggest.titlePlaceholder")}
                      value={values.title}
                      onChange={(event) =>
                        updateValue("title", event.target.value)
                      }
                      aria-invalid={Boolean(errors.title)}
                      aria-describedby={
                        errors.title ? "idea-title-error" : undefined
                      }
                    />
                    {errors.title ? (
                      <p
                        id="idea-title-error"
                        className="text-[11px] text-destructive"
                      >
                        {errors.title}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-3">
                      <Label htmlFor="idea-details">
                        {t("suggest.details")}
                        <span
                          className="ml-1 text-destructive"
                          aria-hidden="true"
                        >
                          *
                        </span>
                      </Label>
                      <span
                        className="font-mono text-[10px] text-muted-foreground"
                        aria-hidden="true"
                      >
                        {t("suggest.detailsHint", {
                          count: values.details.length,
                        })}
                      </span>
                    </div>
                    <Textarea
                      id="idea-details"
                      name="details"
                      required
                      maxLength={1200}
                      rows={6}
                      placeholder={t("suggest.detailsPlaceholder")}
                      value={values.details}
                      onChange={(event) =>
                        updateValue("details", event.target.value)
                      }
                      aria-invalid={Boolean(errors.details)}
                      aria-describedby={
                        errors.details ? "idea-details-error" : undefined
                      }
                    />
                    {errors.details ? (
                      <p
                        id="idea-details-error"
                        className="text-[11px] text-destructive"
                      >
                        {errors.details}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-4 border-t border-border/60 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <p className="max-w-[34ch] text-[11px] leading-5 text-muted-foreground">
                      {isGithubPages
                        ? t("suggest.githubPrivacy")
                        : t("suggest.privacy")}
                    </p>
                    <Button
                      type="submit"
                      disabled={status === "sending"}
                      className="group min-w-[160px]"
                    >
                      {status === "sending" ? (
                        <LoaderCircle
                          className="size-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : null}
                      {status === "sending"
                        ? t("suggest.sending")
                        : t("suggest.submit")}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>

          <aside className="rounded-2xl border border-border/80 bg-card/55 p-6 shadow-card lg:sticky lg:top-24">
            <p className="eyebrow">{t("suggest.asideEyebrow")}</p>
            <h2 className="mt-3 text-xl font-medium tracking-tight">
              {t("suggest.asideTitle")}
            </h2>
            <ol className="mt-6 space-y-5">
              {[t("suggest.tip1"), t("suggest.tip2"), t("suggest.tip3")].map(
                (tip, index) => (
                  <li key={tip} className="flex gap-3">
                    <span className="mt-0.5 font-mono text-[9px] tracking-widest text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[13px] leading-6 text-muted-foreground">
                      {tip}
                    </span>
                  </li>
                ),
              )}
            </ol>
            <div className="mt-8 border-t border-border/60 pt-5">
              <p className="text-[11px] leading-5 text-muted-foreground">
                {t("suggest.direct")}
              </p>
              <a
                href="https://github.com/hihihaha-143/helper-susa/issues"
                target="_blank"
                rel="noreferrer"
                className="group mt-3 inline-flex items-center gap-2 text-[12.5px] font-medium text-foreground"
              >
                {t("suggest.github")}
                <ArrowUpRight
                  className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
            <Link
              to="/about"
              className="link-underline mt-6 inline-block text-[11px] text-muted-foreground hover:text-foreground"
            >
              {t("header.about")} susa~
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
