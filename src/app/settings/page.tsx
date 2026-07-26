"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Building2,
  FileText,
  CreditCard,
  BellRing,
  Save,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Globe,
  Mail,
  Percent,
  Calendar,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";

export default function SettingsPage() {
  const { showToast } = useToast();

  // Business Details State
  const [companyName, setCompanyName] = useState("Invoicify Pro Technologies Inc.");
  const [taxId, setTaxId] = useState("US-VAT-90218492");
  const [address, setAddress] = useState("500 Silicon Way, Suite 800, San Francisco, CA 94107");
  const [email, setEmail] = useState("billing@invoicify.io");
  const [website, setWebsite] = useState("https://invoicify.io");

  // Default Invoice Settings State
  const [invoicePrefix, setInvoicePrefix] = useState("INV-2026-");
  const [defaultTaxRate, setDefaultTaxRate] = useState<number>(10);
  const [defaultPaymentTerms, setDefaultPaymentTerms] = useState("net_30");
  const [currency, setCurrency] = useState("USD");
  const [invoiceNotes, setInvoiceNotes] = useState(
    "Thank you for choosing Invoicify Pro! Please process payment within the agreed terms."
  );

  // Gateway Toggles State
  const [stripeConnected, setStripeConnected] = useState(true);
  const [stripeApiKey, setStripeApiKey] = useState("sk_live_992018492018204192");
  const [showStripeKey, setShowStripeKey] = useState(false);

  const [wireConnected, setWireConnected] = useState(true);
  const [bankIban, setBankIban] = useState("US98 WF 1234 5678 9012 3456 78");
  const [bankSwift, setBankSwift] = useState("WFBIUS6S");

  const [paypalConnected, setPaypalConnected] = useState(false);
  const [paypalEmail, setPaypalEmail] = useState("paypal@invoicify.io");

  // Reminder Config State
  const [reminder3DaysBefore, setReminder3DaysBefore] = useState(true);
  const [reminderOnDueDate, setReminderOnDueDate] = useState(true);
  const [reminder7DaysOverdue, setReminder7DaysOverdue] = useState(true);
  const [reminder14DaysOverdue, setReminder14DaysOverdue] = useState(false);

  // Save Settings handler
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Business & Invoice Settings updated successfully!", "success");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            Business & System Settings
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              Synced
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure legal company details, default tax rates, invoice numbering prefixes, payment gateways, and automated reminders.
          </p>
        </div>
        <Button
          variant="emerald"
          leftIcon={<Save className="h-4 w-4" />}
          onClick={handleSaveSettings}
        >
          Save All Settings
        </Button>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Section 1: Business Details */}
        <GlassPanel className="p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
            <div className="h-9 w-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Business Information</h2>
              <p className="text-xs text-slate-400">
                Official entity details displayed on client invoice footers and tax statements.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Company Name
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:border-violet-500"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Tax ID / VAT Registration
              </label>
              <input
                type="text"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:border-violet-500"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Billing Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:border-violet-500"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Company Website
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-300 mb-1">
                Registered Business Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:border-violet-500"
                required
              />
            </div>
          </div>
        </GlassPanel>

        {/* Section 2: Default Invoice Settings */}
        <GlassPanel className="p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
            <div className="h-9 w-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Default Invoice Settings</h2>
              <p className="text-xs text-slate-400">
                Default numbering formats, standard payment terms, tax rates, and notes.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Invoice Number Prefix
              </label>
              <input
                type="text"
                value={invoicePrefix}
                onChange={(e) => setInvoicePrefix(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white font-mono font-bold focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Default Tax Rate (%)
              </label>
              <input
                type="number"
                value={defaultTaxRate}
                onChange={(e) => setDefaultTaxRate(Number(e.target.value))}
                min={0}
                max={100}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Default Payment Terms
              </label>
              <select
                value={defaultPaymentTerms}
                onChange={(e) => setDefaultPaymentTerms(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="due_on_receipt">Due on Receipt (Net 0)</option>
                <option value="net_15">Net 15 Days</option>
                <option value="net_30">Net 30 Days</option>
                <option value="net_60">Net 60 Days</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block font-semibold text-slate-300 mb-1">
                Standard Footer Notes & Terms
              </label>
              <textarea
                rows={3}
                value={invoiceNotes}
                onChange={(e) => setInvoiceNotes(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </GlassPanel>

        {/* Section 3: Payment Gateway Integrations */}
        <GlassPanel className="p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CreditCard className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Payment Gateway Integration Toggles</h2>
              <p className="text-xs text-slate-400">
                Connect live payment processors to allow instant online client checkout.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Stripe Card */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-xs">
                    S
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">Stripe Online Payments</h3>
                    <p className="text-xs text-slate-400">
                      Credit cards, Apple Pay, Google Pay & ACH direct debit
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={stripeConnected}
                    onChange={(e) => setStripeConnected(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
                </label>
              </div>

              {stripeConnected && (
                <div className="pt-2 text-xs space-y-2">
                  <label className="block text-slate-300 font-semibold">
                    Stripe Live API Key
                  </label>
                  <div className="relative">
                    <input
                      type={showStripeKey ? "text" : "password"}
                      value={stripeApiKey}
                      onChange={(e) => setStripeApiKey(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3 pr-10 py-2 font-mono text-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => setShowStripeKey(!showStripeKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showStripeKey ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Wire Transfer Card */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-xs">
                    W
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">Direct Wire / SWIFT Bank Transfer</h3>
                    <p className="text-xs text-slate-400">
                      Display IBAN & BIC instructions on invoice PDFs
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wireConnected}
                    onChange={(e) => setWireConnected(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
                </label>
              </div>

              {wireConnected && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      Account / IBAN
                    </label>
                    <input
                      type="text"
                      value={bankIban}
                      onChange={(e) => setBankIban(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      SWIFT / BIC Code
                    </label>
                    <input
                      type="text"
                      value={bankSwift}
                      onChange={(e) => setBankSwift(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-mono"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* PayPal Card */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400 font-bold text-xs">
                    P
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">PayPal Checkout</h3>
                    <p className="text-xs text-slate-400">
                      Enable one-click PayPal checkout links
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={paypalConnected}
                    onChange={(e) => setPaypalConnected(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
                </label>
              </div>

              {paypalConnected && (
                <div className="pt-2 text-xs">
                  <label className="block text-slate-300 font-semibold mb-1">
                    PayPal Merchant Email
                  </label>
                  <input
                    type="email"
                    value={paypalEmail}
                    onChange={(e) => setPaypalEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                  />
                </div>
              )}
            </div>
          </div>
        </GlassPanel>

        {/* Section 4: Automated Payment Reminders Config */}
        <GlassPanel className="p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
            <div className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <BellRing className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Automated Payment Reminders Configuration</h2>
              <p className="text-xs text-slate-400">
                Automate email reminders based on invoice maturity timelines to reduce DSO.
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div>
                <span className="font-bold text-white text-sm block">
                  Send 3 days before due date
                </span>
                <span className="text-slate-400">
                  Friendly upcoming payment notification with direct payment link
                </span>
              </div>
              <input
                type="checkbox"
                checked={reminder3DaysBefore}
                onChange={(e) => setReminder3DaysBefore(e.target.checked)}
                className="h-4 w-4 accent-violet-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div>
                <span className="font-bold text-white text-sm block">
                  Send notification on due date
                </span>
                <span className="text-slate-400">
                  Prompt notice informing client that payment is due today
                </span>
              </div>
              <input
                type="checkbox"
                checked={reminderOnDueDate}
                onChange={(e) => setReminderOnDueDate(e.target.checked)}
                className="h-4 w-4 accent-violet-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div>
                <span className="font-bold text-white text-sm block text-amber-300">
                  Send 7 days overdue notice
                </span>
                <span className="text-slate-400">
                  Escalation reminder for past-due balances with outstanding summary statement
                </span>
              </div>
              <input
                type="checkbox"
                checked={reminder7DaysOverdue}
                onChange={(e) => setReminder7DaysOverdue(e.target.checked)}
                className="h-4 w-4 accent-amber-500 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div>
                <span className="font-bold text-white text-sm block text-rose-400">
                  Send 14 days overdue warning
                </span>
                <span className="text-slate-400">
                  Final collections notice before applying late interest fee
                </span>
              </div>
              <input
                type="checkbox"
                checked={reminder14DaysOverdue}
                onChange={(e) => setReminder14DaysOverdue(e.target.checked)}
                className="h-4 w-4 accent-rose-500 rounded cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <Button
              variant="emerald"
              size="lg"
              leftIcon={<Save className="h-4 w-4" />}
              type="submit"
            >
              Save All Settings
            </Button>
          </div>
        </GlassPanel>
      </form>
    </div>
  );
}
