"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  IconArrowLeft,
  IconBrandTabler,
  IconPhoto,
  IconSettings,
  IconShoppingBag,
  IconUserBolt,
} from "@tabler/icons-react";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { Sidebar, SidebarBody, SidebarLink, useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";

/* ---------------------------------------------------------------------------
   DashboardShell — the frame every signed-in page is rendered inside.

   The rail used to live in pages/dashboard/page.tsx, which meant it existed
   only on the wizard: navigating to the market catalogue replaced the document
   and the rail vanished, as if leaving the dashboard. The rail is furniture, not
   a page, so it belongs in a layout that wraps the whole signed-in area.

   Routes that opt out — /dashboard/lab and /dashboard/stepper-demo — sit
   outside the (shell) route group and keep their full-bleed, no-auth look.
--------------------------------------------------------------------------- */

const NAV = [
  { label: "Dashboard", href: "/dashboard", Icon: IconBrandTabler },
  { label: "Market", href: "/dashboard/market", Icon: IconShoppingBag },
  { label: "Image bench", href: "/dashboard/images", Icon: IconPhoto },
  { label: "Profile", href: "/dashboard/profile", Icon: IconUserBolt },
  { label: "Settings", href: "/dashboard/settings", Icon: IconSettings },
] as const;

/**
 * The root route matches exactly, everything else also claims its children, so
 * a nested page marks its own row rather than the dashboard one.
 */
function isCurrent(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  /* The gate lives here rather than in the wizard page, so every route inside
     the shell is protected by construction instead of by remembering to add
     the check. */
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen h-screen w-full bg-[#0a0a0a] flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          <p className="text-xs text-neutral-400 font-mono tracking-wide">Loading session…</p>
        </div>
      </div>
    );
  }

  const handleLogout = async (event: React.MouseEvent) => {
    event.preventDefault();
    await logout();
    router.push("/login");
  };

  /* Every row is a destination. Logout is the one exception and is deliberately
     the only entry that is not a link — it performs an action, it does not
     navigate anywhere you could come back to. */
  const links = [
    ...NAV.map(({ label, href, Icon }) => ({
      label,
      href,
      active: isCurrent(pathname, href),
      icon: <Icon className="h-5 w-5 shrink-0" />,
    })),
    {
      label: "Logout",
      href: "#logout",
      active: false,
      onClick: handleLogout,
      icon: <IconArrowLeft className="h-5 w-5 shrink-0" />,
    },
  ];

  const userAvatar = user.photoURL || "https://assets.aceternity.com/manu.png";
  const userDisplayName = user.displayName || user.email?.split("@")[0] || "Evaluator";

  return (
    <div className="min-h-screen h-screen w-full bg-[#0a0a0a] flex items-center justify-center p-2 sm:p-4 overflow-hidden select-none">
      <div
        className={cn(
          "w-full h-full flex flex-col md:flex-row overflow-hidden rounded-xl border border-neutral-800 bg-[#121212] shadow-2xl",
        )}
      >
        <Sidebar open={open} setOpen={setOpen}>
          <SidebarBody className="justify-between gap-10 bg-[#141414] border-r border-neutral-800/80">
            <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
              <BrandLogo />
              <div className="mt-8 flex flex-col gap-1.5">
                {links.map((link) => (
                  <SidebarLink key={link.label} link={link} active={link.active} />
                ))}
              </div>
            </div>
            <div>
              <SidebarLink
                link={{
                  label: userDisplayName,
                  href: "/dashboard/profile",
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
                active={pathname === "/dashboard/profile"}
              />
            </div>
          </SidebarBody>
        </Sidebar>

        {/* The dark scope sits on the pane itself, not on an inner wrapper: the
            wizard is not a panel, so its fields have to read against the pane
            background.

            Pages own their own width and padding — the wizard wants a 3xl
            column, the catalogue a 6xl grid — so this element supplies only the
            scroll pane. */}
        <main
          className="dark min-w-0 flex-1 h-full overflow-y-auto overflow-x-hidden bg-bg text-fg"
          style={{ colorScheme: "dark" }}
        >
          {children}
        </main>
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
      <BrandLockup textVisible={animate ? open : true} animateText={animate} textClassName="text-white" />
    </Link>
  );
};
