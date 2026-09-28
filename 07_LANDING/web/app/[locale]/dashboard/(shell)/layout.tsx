import { DashboardShell } from "@/components/dashboard/dashboard-shell";

/**
 * Everything under (shell) renders inside the signed-in frame — the sidebar
 * rail, the auth gate, and the dark scroll pane. The group name is a route
 * group, so it does not appear in any URL.
 *
 * /dashboard/lab and /dashboard/stepper-demo stay outside it deliberately:
 * they are development harnesses that must open without a session and use the
 * full width of the window.
 */
export default function DashboardShellLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
