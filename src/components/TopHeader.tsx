"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  Search,
  Bell,
  Plus,
  ChevronDown,
  Check,
  Globe,
  X,
  AlertCircle,
  Clock,
  ArrowRight,
} from "lucide-react";
import { useToast } from "@/context/ToastContext";

interface TopHeaderProps {
  onMobileMenuToggle?: () => void;
  currentCurrency?: string;
  onCurrencyChange?: (currency: string) => void;
  onCreateInvoice?: () => void;
}

export interface CurrencyOption {
  code: string;
  symbol: string;
  label: string;
}

export const currencies: CurrencyOption[] = [
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "GBP", symbol: "£", label: "GBP (£)" },
];

const mockNotifications = [
  {
    id: "notif-1",
    invNumber: "INV-2026-041",
    client: "Acme Corporation",
    amount: "$4,500.00",
    daysOverdue: 5,
    time: "2 hours ago",
  },
  {
    id: "notif-2",
    invNumber: "INV-2026-039",
    client: "Nexus Digital Labs",
    amount: "$1,250.00",
    daysOverdue: 12,
    time: "1 day ago",
  },
  {
    id: "notif-3",
    invNumber: "INV-2026-038",
    client: "Horizon Media Group",
    amount: "$3,800.00",
    daysOverdue: 18,
    time: "3 days ago",
  },
  {
    id: "notif-4",
    invNumber: "INV-2026-035",
    client: "Cyberdyne Systems",
    amount: "$850.00",
    daysOverdue: 24,
    time: "5 days ago",
  },
];

export default function TopHeader({
  onMobileMenuToggle,
  currentCurrency = "USD",
  onCurrencyChange,
  onCreateInvoice,
}: TopHeaderProps) {
  const { showToast } = useToast();
  const [selectedCurrency, setSelectedCurrency] = useState(currentCurrency);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const currencyRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Sync prop changes
  useEffect(() => {
    setSelectedCurrency(currentCurrency);
  }, [currentCurrency]);

  // Handle outside clicks for dropdowns
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        currencyRef.current &&
        !currencyRef.current.contains(event.target as Node)
      ) {
        setIsCurrencyOpen(false);
      }
      if (
        notifRef.current &&
        !notifRef.current.contains(event.target as Node)
      ) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard shortcut for Search (⌘K / Ctrl+K)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSelectCurrency = (currCode: string) => {
    setSelectedCurrency(currCode);
    if (onCurrencyChange) {
      onCurrencyChange(currCode);
    }
    setIsCurrencyOpen(false);
    showToast(`Currency updated to ${currCode}`, "info");
  };

  const activeCurrencyObj =
    currencies.find((c) => c.code === selectedCurrency) || currencies[0];

  return (
    <header className="sticky top-0 z-30 h-16 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/80 px-4 md:px-6 flex items-center justify-between shadow-sm">
      {/* Left Section: Mobile Menu & Search */}
      <div className="flex items-center gap-3">
        {/* Mobile Menu Toggle Button */}
        <button
          onClick={onMobileMenuToggle}
          className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500/50"
          aria-label="Toggle Navigation Menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Search Bar Trigger */}
        <button
          onClick={() => setIsSearchOpen(true)}
          className="flex items-center justify-between gap-3 bg-slate-950/60 hover:bg-slate-950/90 border border-slate-800/80 hover:border-slate-700/80 text-slate-400 hover:text-slate-200 px-3.5 py-2 rounded-xl text-sm transition-all shadow-inner w-44 sm:w-64 lg:w-80 group focus:outline-none"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Search className="h-4 w-4 text-slate-400 group-hover:text-violet-400 transition-colors shrink-0" />
            <span className="truncate text-xs sm:text-sm">
              Search invoices, clients...
            </span>
          </div>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-semibold text-slate-400 bg-slate-900 border border-slate-700/60 rounded-md shadow-sm shrink-0">
            <span>⌘</span>K
          </kbd>
        </button>
      </div>

      {/* Right Section: Controls & Shortcuts */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Quick Currency Switcher Dropdown */}
        <div className="relative" ref={currencyRef}>
          <button
            onClick={() => {
              setIsCurrencyOpen((prev) => !prev);
              setIsNotifOpen(false);
            }}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/60 hover:bg-slate-950/90 border border-slate-800/80 hover:border-slate-700 text-slate-300 text-xs sm:text-sm font-semibold transition-all focus:outline-none"
            aria-label="Select Currency"
          >
            <Globe className="h-4 w-4 text-violet-400 shrink-0" />
            <span className="hidden xs:inline">{activeCurrencyObj.label}</span>
            <span className="xs:hidden">{activeCurrencyObj.code}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                isCurrencyOpen ? "rotate-180 text-violet-400" : ""
              }`}
            />
          </button>

          <AnimatePresence>
            {isCurrencyOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-48 bg-slate-900/95 border border-slate-800 rounded-xl shadow-2xl backdrop-blur-xl py-1.5 z-50 overflow-hidden"
              >
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800/60">
                  Active Display Currency
                </div>
                {currencies.map((curr) => {
                  const isSelected = curr.code === selectedCurrency;
                  return (
                    <button
                      key={curr.code}
                      onClick={() => handleSelectCurrency(curr.code)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium transition-colors ${
                        isSelected
                          ? "bg-violet-600/20 text-violet-300 font-semibold"
                          : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 text-center font-bold text-violet-400">
                          {curr.symbol}
                        </span>
                        <span>{curr.label}</span>
                      </div>
                      {isSelected && (
                        <Check className="h-4 w-4 text-violet-400" />
                      )}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notification Bell Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setIsNotifOpen((prev) => !prev);
              setIsCurrencyOpen(false);
            }}
            className="relative p-2 rounded-xl bg-slate-950/60 hover:bg-slate-950/90 border border-slate-800/80 hover:border-slate-700 text-slate-300 hover:text-white transition-colors focus:outline-none"
            aria-label="View Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-bold ring-2 ring-slate-900 animate-pulse">
              4
            </span>
          </button>

          <AnimatePresence>
            {isNotifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl backdrop-blur-xl z-50 overflow-hidden"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80 bg-slate-950/40">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-rose-400" />
                    <span className="font-semibold text-sm text-slate-100">
                      Overdue Payment Alerts
                    </span>
                  </div>
                  <span className="px-2 py-0.5 text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-full">
                    4 Overdue
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60">
                  {mockNotifications.map((notif) => (
                    <Link
                      key={notif.id}
                      href="/"
                      onClick={() => setIsNotifOpen(false)}
                      className="block p-3.5 hover:bg-slate-800/50 transition-colors group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-violet-300">
                              {notif.invNumber}
                            </span>
                            <span className="text-xs font-semibold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                              +{notif.daysOverdue}d late
                            </span>
                          </div>
                          <p className="text-xs font-medium text-slate-200 mt-1">
                            {notif.client}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-slate-100 bg-slate-800 px-2 py-1 rounded-lg border border-slate-700">
                          {notif.amount}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-2">
                        <Clock className="h-3 w-3 text-slate-400" />
                        <span>{notif.time}</span>
                      </div>
                    </Link>
                  ))}
                </div>

                <div className="p-3 border-t border-slate-800/80 bg-slate-950/40 text-center">
                  <Link
                    href="/"
                    onClick={() => setIsNotifOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    <span>View all invoices in Studio</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* "+ Create Invoice" violet shortcut button */}
        {onCreateInvoice ? (
          <button
            onClick={onCreateInvoice}
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-xs sm:text-sm px-3.5 sm:px-4.5 py-2 rounded-xl shadow-lg shadow-violet-600/25 flex items-center gap-2 transition-all active:scale-[0.98] border border-violet-400/20 shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Create Invoice</span>
            <span className="sm:hidden">Create</span>
          </button>
        ) : (
          <Link
            href="/?create=true"
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-xs sm:text-sm px-3.5 sm:px-4.5 py-2 rounded-xl shadow-lg shadow-violet-600/25 flex items-center gap-2 transition-all active:scale-[0.98] border border-violet-400/20 shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Create Invoice</span>
            <span className="sm:hidden">Create</span>
          </Link>
        )}
      </div>

      {/* Global Search Modal / Command Palette */}
      <AnimatePresence>
        {isSearchOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSearchOpen(false)}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-10"
            >
              <div className="flex items-center px-4 border-b border-slate-800">
                <Search className="h-5 w-5 text-violet-400 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Type invoice #, client name, or payment ref..."
                  className="w-full bg-transparent px-3 py-4 text-slate-100 placeholder-slate-400 text-sm focus:outline-none"
                />
                <button
                  onClick={() => setIsSearchOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-4 max-h-80 overflow-y-auto space-y-3 text-xs">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Quick Navigation & Actions
                </div>
                <div className="space-y-1">
                  <Link
                    href="/"
                    onClick={() => setIsSearchOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-800/60 text-slate-200 transition-colors"
                  >
                    <span className="font-medium">Invoices Studio</span>
                    <span className="text-slate-400 text-[11px]">Go to /</span>
                  </Link>
                  <Link
                    href="/payments"
                    onClick={() => setIsSearchOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-800/60 text-slate-200 transition-colors"
                  >
                    <span className="font-medium">Payments & Ledger</span>
                    <span className="text-slate-400 text-[11px]">Go to /payments</span>
                  </Link>
                  <Link
                    href="/clients"
                    onClick={() => setIsSearchOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-800/60 text-slate-200 transition-colors"
                  >
                    <span className="font-medium">Clients Directory</span>
                    <span className="text-slate-400 text-[11px]">Go to /clients</span>
                  </Link>
                </div>
              </div>
              <div className="px-4 py-2.5 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-[11px] text-slate-400">
                <span>Press <kbd className="px-1 bg-slate-800 rounded">ESC</kbd> to exit</span>
                <span>Invoicify Pro Search</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
