import type { Metadata } from "next";
import "./globals.css";
import { MissionProvider } from "@/components/MissionProvider";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "UPSC MISSION 2029 — Personal Preparation Command",
  description:
    "Local-first personal UPSC CSE 2029 preparation workspace with roadmap, 2-hour daily planner, NCERT tracker, verified YouTube library, 6 GS modules, MCQ engine, spaced revision, and analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        <MissionProvider>
          <AppShell>{children}</AppShell>
        </MissionProvider>
      </body>
    </html>
  );
}
