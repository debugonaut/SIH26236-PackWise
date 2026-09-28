"use client";

import * as React from "react";
/* next-intl's router, not next/navigation's: a plain push("/dashboard") would
 * drop the locale prefix, so someone signing in from /hi/login landed on
 * /en/dashboard in English. */
import { Link, useRouter } from "@/i18n/routing";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Eye, EyeOff } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { cn } from "@/lib/utils";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { useAuth } from "@/components/providers/auth-provider";
import { useTranslations } from "next-intl";
import {
  loginWithEmail,
  registerWithEmail,
  loginWithGoogle,
  loginWithGithub,
  loginAsGuest,
} from "@/lib/firebase";

/* -------------------------------------------------------------------------- */
/* High Quality Carousel Slides (No text overlays)                            */
/*                                                                            */
/* The alts are message keys rather than strings: a screen-reader user on /hi  */
/* should not be read a description of the photograph in a language they did   */
/* not ask for.                                                               */
/* -------------------------------------------------------------------------- */

const SLIDES = [
  { image: "/images/packaging-pantry-pexels.jpg", altKey: "slide1Alt" },
  { image: "/images/pexels-polina-packaging.jpg", altKey: "slide2Alt" },
  { image: "/images/premium-packaging.jpg", altKey: "slide3Alt" },
] as const;

/* -------------------------------------------------------------------------- */
/* Social SVG Icons                                                            */
/* -------------------------------------------------------------------------- */

function GoogleIcon() {
  return (
    <svg className="size-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.94H1.24v3.15C3.26 21.36 7.34 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.26c-.25-.72-.38-1.49-.38-2.26s.13-1.54.38-2.26V6.59H1.24C.45 8.17 0 9.99 0 12s.45 3.83 1.24 5.41l4.04-3.15z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.24 6.59l4.04 3.15c.95-2.84 3.6-4.99 6.72-4.99z"
      />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg className="size-3.5 shrink-0 fill-current text-fg" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg
      className="size-3.5 shrink-0 text-accent"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Standalone Login Page Component (Strict 1 Viewport Height, Zero Scroll)     */
/* -------------------------------------------------------------------------- */

/**
 * Where a signed-in user lands.
 *
 * Directs straight to the dashboard with the requirement builder tool
 * and sidebar.
 */
const AFTER_SIGN_IN = "/dashboard";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const t = useTranslations("Login");

  const [mode, setMode] = React.useState<"signup" | "login">("signup");
  const [showPassword, setShowPassword] = React.useState(false);
  const [agreeTerms, setAgreeTerms] = React.useState(true);
  const [api, setApi] = React.useState<CarouselApi>();
  const [currentSlide, setCurrentSlide] = React.useState(0);

  // Form inputs
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  // Submission state
  const [submitting, setSubmitting] = React.useState(false);
  const [authError, setAuthError] = React.useState<string | null>(null);

  // If already logged in, redirect to dashboard
  React.useEffect(() => {
    if (!authLoading && user) {
      router.replace(AFTER_SIGN_IN);
    }
  }, [user, authLoading, router]);

  // Carousel tracking
  React.useEffect(() => {
    if (!api) return;
    setCurrentSlide(api.selectedScrollSnap());
    const onSelect = () => {
      setCurrentSlide(api.selectedScrollSnap());
    };
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  // Clean error mapper. Firebase's own messages are English only, so the codes
  // are translated here and the provider text is used solely as a last resort.
  const formatAuthError = (err: unknown): string => {
    if (typeof err === "object" && err !== null && "code" in err) {
      const code = String((err as { code: string }).code);
      switch (code) {
        case "auth/email-already-in-use":
          return t("errEmailInUse");
        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
          return t("errInvalidCredential");
        case "auth/weak-password":
          return t("errWeakPassword");
        case "auth/unauthorized-domain":
          return t("errUnauthorizedDomain");
        case "auth/operation-not-allowed":
          return t("errOperationNotAllowed");
        case "auth/account-exists-with-different-credential":
          return t("errAccountExists");
        case "auth/popup-blocked":
          return t("errPopupBlocked");
        default:
          return (err as { message?: string }).message || t("errGeneric");
      }
    }
    return t("errUnexpected");
  };

  /* -------------------------------------------------------------------------- */
  /* Form Submission: Email / Password Auth                                     */
  /* -------------------------------------------------------------------------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);

    try {
      if (mode === "signup") {
        const displayName = `${firstName.trim()} ${lastName.trim()}`.trim() || undefined;
        await registerWithEmail(email.trim(), password, displayName);
      } else {
        await loginWithEmail(email.trim(), password);
      }
      router.push(AFTER_SIGN_IN);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  /* -------------------------------------------------------------------------- */
  /* OAuth & Guest Handlers                                                    */
  /* -------------------------------------------------------------------------- */
  const handleGoogleLogin = async () => {
    setAuthError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
      router.push(AFTER_SIGN_IN);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGithubLogin = async () => {
    setAuthError(null);
    setSubmitting(true);
    try {
      await loginWithGithub();
      router.push(AFTER_SIGN_IN);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuestLogin = async () => {
    setAuthError(null);
    setSubmitting(true);
    try {
      await loginAsGuest();
      router.push(AFTER_SIGN_IN);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-screen min-h-[100dvh] lg:h-screen lg:h-[100dvh] lg:max-h-[100dvh] bg-bg text-fg font-sans grid grid-cols-1 lg:grid-cols-2 overflow-y-auto lg:overflow-hidden select-none">
      {/* -------------------------------------------------------------------- */}
      {/* LEFT HALF: High Quality Full-Bleed Carousel (No Text On Images)       */}
      {/* -------------------------------------------------------------------- */}
      <div className="relative w-full h-full max-h-screen bg-surface-2 overflow-hidden order-2 lg:order-1 hidden lg:block">
        <Carousel
          setApi={setApi}
          opts={{
            loop: true,
          }}
          plugins={[
            Autoplay({
              delay: 3500,
              stopOnInteraction: false,
            }),
          ]}
          className="w-full h-full"
        >
          <CarouselContent className="-ml-0 h-full">
            {SLIDES.map((slide, index) => (
              <CarouselItem key={index} className="pl-0 h-full relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.image}
                  alt={t(slide.altKey)}
                  className="w-full h-full object-cover select-none"
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        {/* Minimal Bottom Pill Indicators */}
        {api && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
            {SLIDES.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => api?.scrollTo(index)}
                aria-label={t("goToSlide", { index: index + 1 })}
                className={cn(
                  "h-1 rounded-full transition-all duration-300 cursor-pointer shadow-md",
                  currentSlide === index
                    ? "w-8 bg-accent"
                    : "w-3.5 bg-white/50 hover:bg-white/80"
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* -------------------------------------------------------------------- */}
      {/* RIGHT HALF: Dedicated Auth Form (Strict 1 Viewport Height On Desktop) */}
      {/* -------------------------------------------------------------------- */}
      <div className="min-h-screen min-h-[100dvh] lg:h-full lg:max-h-screen bg-surface flex flex-col justify-between px-5 sm:px-10 lg:px-14 py-4 sm:py-6 relative border-l border-line order-1 lg:order-2 overflow-y-auto lg:overflow-hidden select-text">
        {/* Top Bar: Brand Logo + LanguageSwitcher + ThemeToggle */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <Link
            href="/"
            aria-label={t("backToHome")}
            className="hover:opacity-85 transition inline-block"
          >
            <BrandLockup />
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>

        {/* Center Container: Auth Form */}
        <div className="w-full max-w-[400px] mx-auto my-auto shrink-0 py-4 sm:py-2">
          {/* Header */}
          <div className="mb-4 sm:mb-5">
            <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-fg leading-snug">
              {mode === "signup" ? t("createAccount") : t("welcomeBack")}
            </h1>
            <p className="mt-1 text-xs text-fg-muted">
              {mode === "signup" ? (
                <>
                  {t("haveAccount")}{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setAuthError(null);
                    }}
                    className="text-accent hover:text-accent-deep font-semibold underline underline-offset-4 transition cursor-pointer"
                  >
                    {t("logIn")}
                  </button>
                </>
              ) : (
                <>
                  {t("noAccount")}{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signup");
                      setAuthError(null);
                    }}
                    className="text-accent hover:text-accent-deep font-semibold underline underline-offset-4 transition cursor-pointer"
                  >
                    {t("signUp")}
                  </button>
                </>
              )}
            </p>
          </div>

          {/* Error Banner */}
          {authError && (
            <div className="mb-3.5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-500 font-medium flex items-start gap-2">
              <span className="shrink-0 mt-0.5 font-bold">⚠️</span>
              <span className="leading-snug">{authError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-3">
            {mode === "signup" && (
              /* First Name & Last Name */
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="firstName" className="sr-only">
                    {t("firstName")}
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder={t("firstName")}
                    disabled={submitting}
                    className="w-full rounded-lg border border-line bg-surface-2/70 px-3.5 py-2.5 text-xs sm:text-sm text-fg placeholder:text-fg-muted/60 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/20 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="sr-only">
                    {t("lastName")}
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder={t("lastName")}
                    disabled={submitting}
                    className="w-full rounded-lg border border-line bg-surface-2/70 px-3.5 py-2.5 text-xs sm:text-sm text-fg placeholder:text-fg-muted/60 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/20 disabled:opacity-50"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label htmlFor="email" className="sr-only">
                {t("emailAddress")}
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("emailAddress")}
                disabled={submitting}
                className="w-full rounded-lg border border-line bg-surface-2/70 px-3.5 py-2.5 text-xs sm:text-sm text-fg placeholder:text-fg-muted/60 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/20 disabled:opacity-50"
              />
            </div>

            {/* Password with Eye Toggle */}
            <div className="relative">
              <label htmlFor="password" className="sr-only">
                {t("password")}
              </label>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "signup" ? t("createPassword") : t("password")}
                disabled={submitting}
                className="w-full rounded-lg border border-line bg-surface-2/70 px-3.5 py-2.5 pr-10 text-xs sm:text-sm text-fg placeholder:text-fg-muted/60 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/20 disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg transition cursor-pointer"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            {/* Checkbox Options */}
            {mode === "signup" ? (
              <div className="flex items-center gap-2 pt-0.5">
                <input
                  id="terms"
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  required
                  className="size-3.5 rounded border-line bg-surface-2 text-accent accent-accent cursor-pointer"
                />
                <label htmlFor="terms" className="text-[11px] sm:text-xs text-fg-muted select-none cursor-pointer">
                  {t("agreeTo")} {t("terms")} {t("and")} {t("privacyPolicy")}
                </label>
              </div>
            ) : (
              <div className="flex items-center justify-between pt-0.5 text-xs">
                <label className="flex items-center gap-2 text-fg-muted select-none cursor-pointer">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="size-3.5 rounded border-line bg-surface-2 text-accent accent-accent cursor-pointer"
                  />
                  <span className="text-[11px] sm:text-xs">{t("rememberMe")}</span>
                </label>
                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    setAuthError(t("resetNotice"));
                  }}
                  className="text-accent hover:text-accent-deep hover:underline text-[11px] sm:text-xs font-medium"
                >
                  {t("forgotPassword")}
                </a>
              </div>
            )}

            {/* Primary Action Button */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 sm:py-3 px-4 rounded-lg bg-accent hover:bg-accent-deep active:scale-[0.99] text-white font-semibold text-xs sm:text-sm tracking-wide shadow-md shadow-accent/20 transition duration-150 ease-out cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {submitting && (
                  <div className="size-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                )}
                <span>
                  {submitting
                    ? t("authenticating")
                    : mode === "signup"
                    ? t("createAccount")
                    : t("logIn")}
                </span>
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="relative my-4 sm:my-5 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-line" />
            </div>
            <span className="relative bg-surface px-3 text-[11px] text-fg-muted">
              {mode === "signup" ? t("orRegister") : t("orSignIn")}
            </span>
          </div>

          {/* Social OAuth Buttons: Google + GitHub */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={submitting}
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-line bg-surface-2 hover:bg-surface-3 text-fg text-xs font-medium transition cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <GoogleIcon />
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={handleGithubLogin}
              disabled={submitting}
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-line bg-surface-2 hover:bg-surface-3 text-fg text-xs font-medium transition cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <GithubIcon />
              <span>GitHub</span>
            </button>
          </div>

          {/* 1-Click Guest / Demo Mode Button (Great for Judges & Quick Testing) */}
          <div className="mt-2.5">
            <button
              type="button"
              onClick={handleGuestLogin}
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-accent/30 bg-accent/5 hover:bg-accent/10 text-fg text-xs font-medium transition cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <SparkleIcon />
              <span>{t("demoCredentials")}</span>
            </button>
          </div>
        </div>

        {/* Quiet Footer: Single Terms & Privacy Links */}
        <div className="text-center text-[11px] text-fg-muted/75 shrink-0 space-y-1.5 pb-2">
          <p>
            {t("footerLegal")}{" "}
            <Link
              href="/terms"
              target="_blank"
              className="text-fg font-medium underline underline-offset-2 hover:text-accent transition"
            >
              {t("termsOfService")}
            </Link>{" "}
            {t("and")}{" "}
            <Link
              href="/privacy"
              target="_blank"
              className="text-fg font-medium underline underline-offset-2 hover:text-accent transition"
            >
              {t("privacyPolicy")}
            </Link>
            .
          </p>
          <div>
            <Link href="/" className="text-fg-subtle hover:text-fg transition text-[11px]">
              ← {t("backToHome")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
