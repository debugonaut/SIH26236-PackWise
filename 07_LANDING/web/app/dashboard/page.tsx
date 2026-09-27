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

        {/* Clean Skeletal Content Layout */}
        <DashboardSkeleton />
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

// Skeletal dashboard matching exact Aceternity specification & screenshot
const DashboardSkeleton = () => {
  return (
    <div className="flex flex-1 overflow-hidden">
      <div className="flex h-full w-full flex-1 flex-col gap-3 rounded-tl-2xl border border-neutral-800/80 bg-[#161616] p-3 md:p-6 overflow-hidden">
        {/* Top 4 Skeletal Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[...new Array(4)].map((_, idx) => (
            <div
              key={"top-skeleton-" + idx}
              className="h-20 sm:h-24 w-full animate-pulse rounded-xl bg-neutral-800/60 border border-neutral-700/20"
            />
          ))}
        </div>

        {/* Bottom 2 Large Skeletal Panes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 min-h-0">
          {[...new Array(2)].map((_, idx) => (
            <div
              key={"bottom-skeleton-" + idx}
              className="h-full w-full animate-pulse rounded-xl bg-neutral-800/50 border border-neutral-700/20"
            />
          ))}
        </div>
      </div>
    </div>
  );
};
