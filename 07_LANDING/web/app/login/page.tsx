"use client";

import * as React from "react";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Eye, EyeOff } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* High Quality Carousel Slides (No text overlays)                            */
/* -------------------------------------------------------------------------- */

const SLIDES = [
  {
    image: "/images/packaging-pantry-pexels.jpg",
    alt: "Protective food packaging with sealed dry goods, canned preserves, and barrier films",
  },
  {
    image: "/images/pexels-polina-packaging.jpg",
    alt: "Fresh produce sealed in stretch barrier wrap on packaging tray",
  },
  {
    image: "/images/premium-packaging.jpg",
    alt: "Sustainable eco-friendly kraft paperboard food packaging and barrier window containers",
  },
];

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

function AppleIcon() {
  return (
    <svg className="size-3.5 shrink-0 fill-current text-fg" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.66-.8 1.11-1.92.99-3.04-1 .04-2.14.66-2.81 1.45-.59.68-1.12 1.83-.98 2.92 1.11.09 2.18-.59 2.8-1.33" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Standalone Login Page Component (Strict 1 Viewport Height, Zero Scroll)     */
/* -------------------------------------------------------------------------- */

export default function LoginPage() {
  const [mode, setMode] = React.useState<"signup" | "login">("signup");
  const [showPassword, setShowPassword] = React.useState(false);
  const [agreeTerms, setAgreeTerms] = React.useState(true);
  const [api, setApi] = React.useState<CarouselApi>();
  const [currentSlide, setCurrentSlide] = React.useState(0);
  const [submitted, setSubmitted] = React.useState(false);

  // Form values
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
    }, 4000);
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
                <img
                  src={slide.image}
                  alt={slide.alt}
                  className="w-full h-full object-cover select-none"
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        {/* Bottom Slide Indicator Dashes */}
        {SLIDES.length > 1 && (
          <div className="absolute bottom-6 inset-x-0 flex items-center justify-center gap-2 z-20 pointer-events-auto">
            {SLIDES.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => api?.scrollTo(index)}
                aria-label={`Go to slide ${index + 1}`}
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
        
        {/* Top Bar: Brand Logo + ThemeToggle */}
        <div className="flex items-center justify-between shrink-0">
          <Link
            href="/"
            aria-label="PackagingAdvisor Home"
            className="font-bold text-[22px] tracking-[-0.03em] leading-none text-fg hover:opacity-85 transition inline-block"
          >
            Packaging<span className="text-accent ml-0.5">Advisor</span>
          </Link>
          <ThemeToggle />
        </div>

        {/* Center Container: Auth Form (Tightened to fit every screen height) */}
        <div className="w-full max-w-[400px] mx-auto my-auto shrink-0 py-4 sm:py-2">
          {/* Header */}
          <div className="mb-4 sm:mb-5">
            <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-fg leading-snug">
              {mode === "signup" ? "Create an account" : "Welcome back"}
            </h1>
            <p className="mt-1 text-xs text-fg-muted">
              {mode === "signup" ? (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setMode("login")}
                    className="text-accent hover:text-accent-deep font-semibold underline underline-offset-4 transition cursor-pointer"
                  >
                    Log in
                  </button>
                </>
              ) : (
                <>
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setMode("signup")}
                    className="text-accent hover:text-accent-deep font-semibold underline underline-offset-4 transition cursor-pointer"
                  >
                    Sign up
                  </button>
                </>
              )}
            </p>
          </div>

          {/* Submission Feedback Banner */}
          {submitted && (
            <div className="mb-3 rounded-lg border border-ok/30 bg-ok-soft p-2.5 text-xs text-ok font-medium">
              Success! Account credentials recorded. The main platform dashboard is in active development.
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-3">
            {mode === "signup" && (
              /* First Name & Last Name (Side by side) */
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="firstName" className="sr-only">
                    First Name
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    className="w-full rounded-lg border border-line bg-surface-2/70 px-3.5 py-2.5 text-xs sm:text-sm text-fg placeholder:text-fg-muted/60 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/20"
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="sr-only">
                    Last Name
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    className="w-full rounded-lg border border-line bg-surface-2/70 px-3.5 py-2.5 text-xs sm:text-sm text-fg placeholder:text-fg-muted/60 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/20"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label htmlFor="email" className="sr-only">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full rounded-lg border border-line bg-surface-2/70 px-3.5 py-2.5 text-xs sm:text-sm text-fg placeholder:text-fg-muted/60 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/20"
              />
            </div>

            {/* Password with Eye Toggle */}
            <div className="relative">
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "signup" ? "Enter your password" : "Password"}
                className="w-full rounded-lg border border-line bg-surface-2/70 px-3.5 py-2.5 pr-10 text-xs sm:text-sm text-fg placeholder:text-fg-muted/60 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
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
                  I agree to the{" "}
                  <a
                    href="#terms"
                    onClick={(e) => e.preventDefault()}
                    className="text-fg font-medium underline underline-offset-2 hover:text-accent"
                  >
                    Terms &amp; Conditions
                  </a>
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
                  <span className="text-[11px] sm:text-xs">Remember me</span>
                </label>
                <a
                  href="#forgot"
                  onClick={(e) => e.preventDefault()}
                  className="text-accent hover:text-accent-deep hover:underline text-[11px] sm:text-xs font-medium"
                >
                  Forgot password?
                </a>
              </div>
            )}

            {/* Primary Action Button (Hot Red Accent) */}
            <div className="pt-1">
              <button
                type="submit"
                className="w-full py-2.5 sm:py-3 px-4 rounded-lg bg-accent hover:bg-accent-deep active:scale-[0.99] text-white font-semibold text-xs sm:text-sm tracking-wide shadow-md shadow-accent/20 transition duration-150 ease-out cursor-pointer"
              >
                {mode === "signup" ? "Create account" : "Sign in"}
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="relative my-4 sm:my-5 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-line" />
            </div>
            <span className="relative bg-surface px-3 text-[11px] text-fg-muted">
              {mode === "signup" ? "Or register with" : "Or sign in with"}
            </span>
          </div>

          {/* Social OAuth Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-line bg-surface-2 hover:bg-surface-3 text-fg text-xs font-medium transition cursor-pointer active:scale-95"
            >
              <GoogleIcon />
              <span>Google</span>
            </button>
            <button
              type="button"
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-line bg-surface-2 hover:bg-surface-3 text-fg text-xs font-medium transition cursor-pointer active:scale-95"
            >
              <AppleIcon />
              <span>Apple</span>
            </button>
          </div>
        </div>

        {/* Quiet Footer */}
        <div className="text-center text-[11px] text-fg-muted/60 shrink-0">
          By signing up, you agree to our Terms of Service &amp; Privacy Policy.
        </div>
      </div>
    </div>
  );
}
