"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  CreditCard,
  Users,
  BarChart3,
  Settings,
  Receipt,
  X,
  ShieldCheck,
  ChevronRight,
  Sparkles,
} from "lucide-react";

interface SidebarProps {
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const navItems = [
  {
    name: "Invoices Studio",
    href: "/",
    icon: FileText,
    badge: "4",
    badgeColor: "bg-rose-500/20 text-rose-300 border border-rose-500/30",
  },
  {
    name: "Payments & Ledger",
    href: "/payments",
    icon: CreditCard,
  },
  {
    name: "Clients Directory",
    href: "/clients",
    icon: Users,
  },
  {
    name: "Revenue Analytics",
    href: "/analytics",
    icon: BarChart3,
  },
  {
    name: "System Settings",
    href: "/settings",
    icon: Settings,
  },
];

export default function Sidebar({ isMobileOpen = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();

  const isLinkActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900/95 border-r border-slate-800 text-slate-200">
      {/* Branding */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-slate-800/80">
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none"
          onClick={onCloseMobile}
        >
          <div className="relative flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-purple-500 shadow-lg shadow-violet-600/30 ring-1 ring-white/20 group-hover:scale-105 transition-transform duration-200">
            <Receipt className="h-5 w-5 text-white transform -rotate-6" />
            <CreditCard className="h-3.5 w-3.5 text-violet-200 absolute bottom-1 right-1 transform rotate-12" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-xl tracking-tight text-white group-hover:text-violet-200 transition-colors">
              Invoicify
            </span>
            <span className="px-2 py-0.5 text-[10px] font-extrabold tracking-wider uppercase bg-violet-500/20 text-violet-300 border border-violet-500/30 rounded-full shadow-sm">
              PRO
            </span>
          </div>
        </Link>

        {/* Mobile Close Button */}
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Quick Action / Status Banner */}
      <div className="px-4 py-3 border-b border-slate-800/50">
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-violet-950/40 to-indigo-950/40 border border-violet-500/20">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <Sparkles className="h-3.5 w-3.5 text-violet-400 animate-pulse" />
            <span>Automated Billing Active</span>
          </div>
          <span className="h-2 w-2 rounded-full bg-emerald-400 ring-4 ring-emerald-400/20"></span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Core Workspace
        </div>
        {navItems.map((item) => {
          const active = isLinkActive(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onCloseMobile}
              className={`group relative flex items-center justify-between px-3.5 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                active
                  ? "bg-gradient-to-r from-violet-600/25 via-indigo-600/15 to-transparent text-white font-semibold border-l-4 border-violet-500 shadow-sm"
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border-l-4 border-transparent"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`h-5 w-5 transition-colors ${
                    active ? "text-violet-400" : "text-slate-400 group-hover:text-slate-200"
                  }`}
                />
                <span className="truncate">{item.name}</span>
              </div>

              {item.badge ? (
                <span
                  className={`px-2 py-0.5 text-xs font-bold rounded-full ${item.badgeColor}`}
                >
                  {item.badge}
                </span>
              ) : active ? (
                <ChevronRight className="h-4 w-4 text-violet-400 opacity-80" />
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Profile Area */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-900/60">
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/40 hover:bg-slate-800/80 border border-slate-800 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-500 via-indigo-600 to-purple-700 flex items-center justify-center text-white font-bold text-sm shadow-md border border-violet-400/30">
                FA
              </div>
              <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-slate-900"></span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-100 truncate">
                Francis Annor
              </p>
              <p className="text-xs text-slate-400 truncate flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-violet-400 shrink-0" />
                Billing Admin
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden md:block fixed top-0 left-0 bottom-0 z-40 w-[260px]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onCloseMobile}
              className="md:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm"
            />
            {/* Drawer */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 250 }}
              className="md:hidden fixed top-0 left-0 bottom-0 z-50 w-[280px] max-w-[85vw] shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
