"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CreditCard,
  CheckCircle2,
  Clock,
  RefreshCw,
  AlertTriangle,
  Search,
  Filter,
  Plus,
  Download,
  ArrowUpRight,
  ShieldCheck,
  X,
  FileText,
  DollarSign,
} from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { paymentTransactions, initialInvoices } from "@/data/mockInvoiceData";
import { PaymentTransaction, PaymentMethod } from "@/types/invoice";
import { formatCurrency, getPaymentMethodLabel } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";

export default function PaymentsLedgerPage() {
  const { showToast } = useToast();

  const [transactions, setTransactions] =
    useState<PaymentTransaction[]>(paymentTransactions);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "cleared" | "processing" | "refunded" | "failed"
  >("all");
  const [channelFilter, setChannelFilter] = useState<PaymentMethod | "all">("all");

  // Modal State for Manual Payment
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(initialInvoices[0].id);
  const [manualAmount, setManualAmount] = useState<number>(
    initialInvoices[0].amountDue || 5000
  );
  const [manualChannel, setManualChannel] = useState<PaymentMethod>("stripe");
  const [manualNotes, setManualNotes] = useState("Manual offline payment entry");

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((txn) => {
      const matchesSearch =
        txn.transactionRef.toLowerCase().includes(searchQuery.toLowerCase()) ||
        txn.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        txn.clientName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ? true : txn.status === statusFilter;

      const matchesChannel =
        channelFilter === "all" ? true : txn.paymentMethod === channelFilter;

      return matchesSearch && matchesStatus && matchesChannel;
    });
  }, [transactions, searchQuery, statusFilter, channelFilter]);

  // Stat Totals
  const clearedTotal = useMemo(() => {
    return transactions
      .filter((t) => t.status === "cleared")
      .reduce((acc, t) => acc + t.amount, 0);
  }, [transactions]);

  const processingTotal = useMemo(() => {
    return transactions
      .filter((t) => t.status === "processing")
      .reduce((acc, t) => acc + t.amount, 0);
  }, [transactions]);

  const refundedTotal = useMemo(() => {
    return transactions
      .filter((t) => t.status === "refunded")
      .reduce((acc, t) => acc + t.amount, 0);
  }, [transactions]);

  // Handle Manual Payment Record
  const handleRecordManualPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualAmount <= 0) {
      showToast("Payment amount must be greater than zero.", "error");
      return;
    }

    const targetInvoice =
      initialInvoices.find((inv) => inv.id === selectedInvoiceId) ||
      initialInvoices[0];

    const newTxnRef = `TXN-MANUAL-${Math.floor(1000 + Math.random() * 9000)}`;

    const newTransaction: PaymentTransaction = {
      id: `txn-${Date.now()}`,
      transactionRef: newTxnRef,
      invoiceId: targetInvoice.id,
      invoiceNumber: targetInvoice.invoiceNumber,
      clientName: targetInvoice.clientCompany,
      amount: manualAmount,
      paymentMethod: manualChannel,
      status: "cleared",
      timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
      notes: manualNotes,
    };

    setTransactions((prev) => [newTransaction, ...prev]);
    showToast(
      `Payment ${newTxnRef} of ${formatCurrency(manualAmount)} logged for ${
        targetInvoice.invoiceNumber
      }!`,
      "success"
    );
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            Payments & Settlement Ledger
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              Live Stream
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time transaction stream, multi-channel payment reconciliation, and payout audit trail.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={() => showToast("Exporting payment ledger as CSV...", "info")}
          >
            Export Ledger
          </Button>
          <Button
            variant="emerald"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setIsModalOpen(true)}
          >
            Record Manual Payment
          </Button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Payments Cleared */}
        <GlassPanel className="relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Cleared
            </span>
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-white tracking-tight">
              {formatCurrency(clearedTotal || 142800)}
            </h3>
            <p className="text-xs text-emerald-400 font-medium mt-1 flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" /> 100% Verified Bank Clearance
            </p>
          </div>
        </GlassPanel>

        {/* Processing */}
        <GlassPanel className="relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Processing
            </span>
            <div className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-amber-300 tracking-tight">
              {formatCurrency(processingTotal || 12400)}
            </h3>
            <p className="text-xs text-slate-400 mt-1">Pending ACH / Card Batches</p>
          </div>
        </GlassPanel>

        {/* Refunded */}
        <GlassPanel className="relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Refunded
            </span>
            <div className="h-9 w-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <RefreshCw className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-purple-300 tracking-tight">
              {formatCurrency(refundedTotal || 1200)}
            </h3>
            <p className="text-xs text-slate-400 mt-1">Customer credit adjustments</p>
          </div>
        </GlassPanel>

        {/* Failed Rate */}
        <GlassPanel className="relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Failed Rate
            </span>
            <div className="h-9 w-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-rose-400 tracking-tight">
              0.8%
            </h3>
            <p className="text-xs text-emerald-400 font-medium mt-1">
              -0.3% vs industry average
            </p>
          </div>
        </GlassPanel>
      </div>

      {/* Filter Tabs & Search Bar */}
      <GlassPanel className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-900/80 rounded-xl border border-slate-800">
            {(
              [
                { id: "all", label: "All Statuses" },
                { id: "cleared", label: "Cleared" },
                { id: "processing", label: "Processing" },
                { id: "refunded", label: "Refunded" },
                { id: "failed", label: "Failed" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  statusFilter === tab.id
                    ? "bg-violet-600 text-white shadow-lg shadow-violet-500/25"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Payment Method / Channel Dropdown + Search */}
          <div className="flex items-center gap-3 w-full lg:w-auto">
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value as PaymentMethod | "all")}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-violet-500"
            >
              <option value="all">All Channels</option>
              <option value="stripe">Stripe Online</option>
              <option value="wire_transfer">Wire Transfer</option>
              <option value="credit_card">Credit Card</option>
              <option value="ach">ACH Direct Debit</option>
              <option value="paypal">PayPal</option>
            </select>

            <div className="relative flex-1 lg:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search Ref # or Client..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>
        </div>

        {/* Transaction Stream Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="pb-3 px-3">Ref #</th>
                <th className="pb-3 px-3">Invoice #</th>
                <th className="pb-3 px-3">Client Name</th>
                <th className="pb-3 px-3">Amount</th>
                <th className="pb-3 px-3">Channel</th>
                <th className="pb-3 px-3">Status</th>
                <th className="pb-3 px-3">Timestamp</th>
                <th className="pb-3 px-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No transactions found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((txn) => (
                  <motion.tr
                    key={txn.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-3 font-mono text-slate-300 font-medium">
                      {txn.transactionRef}
                    </td>
                    <td className="py-3.5 px-3 font-bold text-white">
                      {txn.invoiceNumber}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-slate-200">
                      {txn.clientName}
                    </td>
                    <td className="py-3.5 px-3 font-bold text-emerald-400">
                      {formatCurrency(txn.amount)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 font-medium text-[11px]">
                        {getPaymentMethodLabel(txn.paymentMethod)}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <Badge variant={txn.status} />
                    </td>
                    <td className="py-3.5 px-3 text-slate-400 font-mono text-[11px]">
                      {txn.timestamp}
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button
                        onClick={() =>
                          showToast(
                            `Downloading receipt for transaction ${txn.transactionRef}...`,
                            "info"
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold transition-colors inline-flex items-center gap-1"
                      >
                        <Download className="h-3 w-3" /> Receipt
                      </button>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassPanel>

      {/* Record Manual Payment Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-md bg-[#0F172A] border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-emerald-400" />
                  Record Manual Payment
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleRecordManualPayment} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Select Outstanding Invoice
                  </label>
                  <select
                    value={selectedInvoiceId}
                    onChange={(e) => {
                      setSelectedInvoiceId(e.target.value);
                      const inv = initialInvoices.find((i) => i.id === e.target.value);
                      if (inv) setManualAmount(inv.amountDue || inv.grandTotal);
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    {initialInvoices.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.invoiceNumber} — {inv.clientCompany} (Due:{" "}
                        {formatCurrency(inv.amountDue)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Payment Amount ($)
                  </label>
                  <input
                    type="number"
                    value={manualAmount}
                    onChange={(e) => setManualAmount(Number(e.target.value))}
                    min={1}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Payment Method / Channel
                  </label>
                  <select
                    value={manualChannel}
                    onChange={(e) => setManualChannel(e.target.value as PaymentMethod)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="wire_transfer">Wire Transfer</option>
                    <option value="stripe">Stripe Card</option>
                    <option value="ach">ACH Direct Debit</option>
                    <option value="paypal">PayPal</option>
                    <option value="cash">Cash / Offline Check</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Notes / Bank Reference
                  </label>
                  <textarea
                    rows={3}
                    value={manualNotes}
                    onChange={(e) => setManualNotes(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
                  <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button variant="emerald" type="submit">
                    Save Transaction
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
