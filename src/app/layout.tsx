import type { Metadata } from "next";
import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Invoicify Pro — Enterprise Invoice Generator & Payment Tracker",
  description:
    "Next-gen billing platform featuring automated invoice generation, live payment reconciliation, aging receivables tracking, and client account statements.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="font-sans h-full bg-[#0B0D17] text-slate-100 selection:bg-violet-500/20 selection:text-violet-300">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
