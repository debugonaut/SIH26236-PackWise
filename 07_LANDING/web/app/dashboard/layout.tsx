import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard · Requirement Builder · PackWise",
  description:
    "Enter a food product's properties and storage conditions to evaluate barrier requirements and compare packaging materials.",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
