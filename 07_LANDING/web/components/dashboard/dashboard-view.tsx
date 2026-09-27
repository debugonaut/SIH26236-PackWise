"use client";

import * as React from "react";
import Link from "next/link";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Container } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { ArrowRight, Database, HelpCircle, ShieldCheck } from "@/components/ui/icon";
import {
  API_BASE,
  RECOMMEND_PATH,
  RequestFailure,
  isRefusal,
  requestRecommendation,
} from "@/lib/api";
import {
  EMPTY_FORM,
  RequirementForm,
  requestNotes,
  toRequest,
  validate,
  type FieldErrors,
  type FormState,
} from "@/components/dashboard/requirement-form";
import {
  RecommendationResult,
  type ResultState,
} from "@/components/dashboard/recommendation-result";

function omit<T extends Record<string, unknown>>(source: T, key: string): T {
  const copy = { ...source };
  delete (copy as Record<string, unknown>)[key];
  return copy;
}

/**
 * The dashboard, standalone for now.
 *
 * It is deliberately not behind the sign-in yet: auth is being built in
 * parallel, and this route has to be testable on its own until the redirect
 * lands. Nothing here reads a session or a token.
 */
export function DashboardView() {
  const [form, setForm] = React.useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [result, setResult] = React.useState<ResultState>({ phase: "idle" });
  const controllerRef = React.useRef<AbortController | null>(null);
  const resultRef = React.useRef<HTMLDivElement>(null);
  const formRef = React.useRef<HTMLDivElement>(null);

  const loading = result.phase === "loading";

  React.useEffect(() => () => controllerRef.current?.abort(), []);

  const scrollTo = (target: React.RefObject<HTMLDivElement | null>) => {
    if (typeof window === "undefined") return;
    // On a wide screen the answer appears beside the form already.
    if (window.matchMedia("(min-width: 1024px)").matches) return;
    requestAnimationFrame(() => target.current?.scrollIntoView({ block: "start" }));
  };

  const run = React.useCallback(
    async (source: FormState) => {
      const nextErrors = validate(source);
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) {
        setResult({ phase: "idle" });
        scrollTo(formRef);
        return;
      }

      const request = toRequest(source);
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      setResult({ phase: "loading", request });
      scrollTo(resultRef);

      try {
        const data = await requestRecommendation(request, { signal: controller.signal });
        if (controller.signal.aborted) return;
        const notes = requestNotes(request, source, data.status);
        setResult(
          isRefusal(data)
            ? { phase: "refusal", request, data, notes }
            : { phase: "ok", request, data, notes },
        );
      } catch (error) {
        if (controller.signal.aborted) return;
        const failure =
          error instanceof RequestFailure
            ? error
            : new RequestFailure(
                "network",
                "Something went wrong before the request could be sent.",
                error instanceof Error ? error.message : String(error),
              );
        setResult({ phase: "failure", request, failure });
      }
    },
    [],
  );

  const handleChange = React.useCallback(
    (patch: Partial<FormState>, editedField?: string) => {
      setForm((previous) => {
        const next = { ...previous, ...patch };
        if (editedField) next.prefilled = omit(next.prefilled, editedField);
        return next;
      });
      if (editedField) {
        setErrors((previous) =>
          editedField in previous ? (omit(previous, editedField) as FieldErrors) : previous,
        );
      }
    },
    [],
  );

  const handleReplace = React.useCallback((next: FormState) => {
    setForm(next);
    setErrors({});
  }, []);

  const retry = React.useCallback(() => {
    if (result.phase !== "failure") return;
    void run(form);
  }, [form, result.phase, run]);

  return (
    <div className="w-full min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur-sm">
        <Container className="flex h-16 items-center justify-between gap-4">
          <Link href="/" aria-label="Back to the site" className="inline-block transition hover:opacity-85">
            <BrandLockup imageClassName="h-7" textClassName="text-[20px]" />
          </Link>
          <div className="flex items-center gap-3">
            <span className="num hidden text-[11px] text-fg-subtle sm:inline">
              {API_BASE}
              {RECOMMEND_PATH}
            </span>
            <Link
              href="/"
              className="hidden items-center gap-1.5 text-[12px] text-fg-muted underline underline-offset-2 transition hover:text-fg sm:inline-flex"
            >
              Back to the site
              <ArrowRight size={13} />
            </Link>
            <ThemeToggle />
          </div>
        </Container>
      </header>

      <Container className="py-8 sm:py-10">
        <div className="flex flex-col gap-3">
          <span className="flex flex-wrap items-center gap-2.5">
            <Tag tone="accent">Requirement builder</Tag>
            <span className="num rounded border border-line bg-surface-2 px-1.5 py-0.5 text-[10.5px] text-fg-subtle uppercase">
              live workspace
            </span>
          </span>
          <h1 className="max-w-3xl text-2xl font-bold tracking-tight text-fg text-balance sm:text-3xl">
            Tell it what you are packing. It works out what the film has to do.
          </h1>
          <p className="max-w-2xl text-[13px] leading-relaxed text-fg-muted sm:text-sm">
            Describe the food and how it will be stored. The engine computes the barrier ceiling from the
            physics, then checks every material it holds against that ceiling and shows you what each one
            failed by. If it cannot answer, it says which measurement is missing instead of guessing.
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-fg-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={13} className="text-ok" />
              Refuses rather than guessing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Database size={13} className="text-accent" />
              44 commodities pre-loaded from the seed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <HelpCircle size={13} className="text-fg-subtle" />
              Every pick carries its margin and its source
            </span>
          </div>
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start">
          <div ref={formRef} className="scroll-mt-20">
            <RequirementForm
              form={form}
              errors={errors}
              loading={loading}
              onChange={handleChange}
              onReplace={handleReplace}
              onSubmit={() => void run(form)}
              onReset={() => {
                controllerRef.current?.abort();
                setForm(EMPTY_FORM);
                setErrors({});
                setResult({ phase: "idle" });
              }}
            />
          </div>

          <div ref={resultRef} className="scroll-mt-20">
            <RecommendationResult
              state={result}
              onPreset={(preset) => {
                setForm(preset.form);
                setErrors({});
                setResult({ phase: "idle" });
                scrollTo(formRef);
              }}
              onRetry={retry}
            />
          </div>
        </div>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[11.5px] text-fg-subtle">
          <span>
            Answers are computed on the fly. Nothing is cached, and no number is carried over from a previous
            submission.
          </span>
          <span className="num">
            POST {API_BASE}
            {RECOMMEND_PATH}
          </span>
        </footer>
      </Container>
    </div>
  );
}
