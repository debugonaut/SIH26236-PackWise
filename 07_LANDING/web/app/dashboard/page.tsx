"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { Sidebar, SidebarBody, SidebarLink, useSidebar } from "@/components/ui/sidebar";
import {
  IconArrowLeft,
  IconBrandTabler,
  IconSettings,
  IconUserBolt,
} from "@tabler/icons-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { RecommendationWizard } from "@/components/dashboard/recommendation-wizard";

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // Protected route check
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen h-screen w-full bg-[#0a0a0a] flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          <p className="text-xs text-neutral-400 font-mono tracking-wide">
            Loading session…
          </p>
        </div>
      </div>
    );
  }

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    await logout();
    router.push("/login");
  };

  const links = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: (
        <IconBrandTabler className="h-5 w-5 shrink-0 text-neutral-300" />
      ),
    },
    {
      label: "Profile",
      href: "#",
      icon: (
        <IconUserBolt className="h-5 w-5 shrink-0 text-neutral-300" />
      ),
    },
    {
      label: "Settings",
      href: "#",
      icon: (
        <IconSettings className="h-5 w-5 shrink-0 text-neutral-300" />
      ),
    },
    {
      label: "Logout",
      href: "#logout",
      onClick: handleLogout,
      icon: (
        <IconArrowLeft className="h-5 w-5 shrink-0 text-neutral-300" />
      ),
    },
  ];

  const userAvatar =
    user.photoURL || "https://assets.aceternity.com/manu.png";
  const userDisplayName =
    user.displayName || user.email?.split("@")[0] || "Evaluator";

  return (
    <div className="min-h-screen h-screen w-full bg-[#0a0a0a] flex items-center justify-center p-2 sm:p-4 overflow-hidden select-none">
      <div
        className={cn(
          "w-full h-full flex flex-col md:flex-row overflow-hidden rounded-xl border border-neutral-800 bg-[#121212] shadow-2xl"
        )}
      >
        {/* Aceternity Sidebar */}
        <Sidebar open={open} setOpen={setOpen}>
          <SidebarBody className="justify-between gap-10 bg-[#141414] border-r border-neutral-800/80">
            <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
              <BrandLogo />
              <div className="mt-8 flex flex-col gap-1.5">
                {links.map((link, idx) => (
                  <SidebarLink key={idx} link={link} />
                ))}
              </div>
            </div>
            <div>
              <SidebarLink
                link={{
                  label: userDisplayName,
                  href: "#",
                  icon: (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={userAvatar}
                      className="h-7 w-7 shrink-0 rounded-full object-cover border border-neutral-700/60"
                      width={50}
                      height={50}
                      alt="Avatar"
                    />
                  ),
                }}
              />
            </div>
          </SidebarBody>
        </Sidebar>

        {/* Recommendation wizard — the pane's working content. */}
        <DashboardPane />
      </div>
    </div>
  );
}

const BrandLogo = () => {
  const { open, animate } = useSidebar();
  return (
    <Link
      href="/"
      className="relative z-20 flex items-center py-1 group focus-visible:outline-none"
      aria-label="PackWise Home"
    >
      <BrandLockup
        textVisible={animate ? open : true}
        animateText={animate}
        textClassName="text-white"
      />
    </Link>
  );
};

const Logo = () => <BrandLogo />;
const LogoIcon = () => <BrandLogo />;

/*
 * The content pane. The shell around it is hardcoded dark (Aceternity frame),
 * while the app's stored theme may be light — so the dark token set is scoped
 * to this pane with a local .dark class rather than flipping the document.
 * Tokens cascade from the nearest .dark ancestor, making the wizard's
 * token-based surfaces resolve against the frame exactly as designed.
 */
const DashboardPane = () => {
  return (
    <div className="dark flex flex-1 overflow-hidden" style={{ colorScheme: "dark" }}>
      <div className="flex h-full w-full flex-1 flex-col rounded-tl-2xl border border-neutral-800/80 bg-[#161616] p-3 md:p-6 overflow-y-auto">
        <RecommendationWizard />
      </div>
    </div>
  );
};
