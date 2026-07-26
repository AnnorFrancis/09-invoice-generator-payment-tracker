"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import Sidebar from "./Sidebar";
import TopHeader from "./TopHeader";
import { ToastProvider } from "@/context/ToastContext";

interface AppShellProps {
  children: React.ReactNode;
}

function AppShellContent({ children }: AppShellProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [currency, setCurrency] = useState("USD");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-violet-500 selection:text-white antialiased">
      {/* Sidebar Component */}
      <Sidebar
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Layout Area offset by 260px on desktop */}
      <div className="md:pl-[260px] flex flex-col min-h-screen">
        {/* Sticky Top Header */}
        <TopHeader
          onMobileMenuToggle={() => setIsMobileOpen((prev) => !prev)}
          currentCurrency={currency}
          onCurrencyChange={(newCurr) => setCurrency(newCurr)}
        />

        {/* Animated Main Content Container */}
        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}

export default function AppShell({ children }: AppShellProps) {
  return (
    <ToastProvider>
      <AppShellContent>{children}</AppShellContent>
    </ToastProvider>
  );
}
