"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Send,
  Download,
  Eye,
  Trash2,
  X,
  Building2,
  Calendar,
  CreditCard,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  initialInvoices,
  clients,
  invoiceKpis,
} from "@/data/mockInvoiceData";
import { Invoice, InvoiceStatus, InvoiceItem, PaymentTerms } from "@/types/invoice";
import { formatCurrency, formatDate, getStatusBadgeConfig } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";

export default function InvoiceDashboardPage() {
  const { showToast } = useToast();

  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | "all">("all");
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isRecordPaymentOpen, setIsRecordPaymentOpen] = useState(false);

  // Record payment state
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>("stripe");

  // Create Invoice form state
  const [newClientId, setNewClientId] = useState(clients[0].id);
  const [newIssueDate, setNewIssueDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [newDueDate, setNewDueDate] = useState(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [newPaymentTerms, setNewPaymentTerms] = useState<PaymentTerms>("net_15");
  const [newItems, setNewItems] = useState<
    Omit<InvoiceItem, "id" | "amount">[]
  >([
    {
      description: "Enterprise System Consulting & Integration",
      quantity: 1,
      unitPrice: 3500,
      taxRate: 10,
    },
  ]);
  const [newNotes, setNewNotes] = useState("Thank you for your business!");

  // Computed KPIs based on active invoices state
  const computedKpis = useMemo(() => {
    const totalInvoiced = invoices.reduce((acc, inv) => acc + inv.grandTotal, 0);
    const totalReceived = invoices.reduce((acc, inv) => acc + inv.amountPaid, 0);
    const outstandingOverdue = invoices
      .filter((inv) => inv.status === "overdue")
      .reduce((acc, inv) => acc + inv.amountDue, 0);
    const paidCount = invoices.filter((inv) => inv.status === "paid").length;
    const pendingCount = invoices.filter((inv) => inv.status === "pending").length;
    const overdueCount = invoices.filter((inv) => inv.status === "overdue").length;

    return {
      totalInvoiced,
      totalReceived,
      outstandingOverdue,
      paidCount,
      pendingCount,
      overdueCount,
      avgPaymentDays: invoiceKpis.avgPaymentDays,
    };
  }, [invoices]);

  // Filtered invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchesSearch =
        inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.clientCompany.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ? true : inv.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [invoices, searchQuery, statusFilter]);

  // Handle open inspector
  const handleOpenInspector = (inv: Invoice) => {
    setSelectedInvoice(inv);
    setIsInspectorOpen(true);
  };

  // Handle opening Record Payment Modal
  const handleOpenRecordPayment = (inv: Invoice) => {
    setSelectedInvoice(inv);
    setPaymentAmount(inv.amountDue);
    setIsRecordPaymentOpen(true);
  };

  // Handle recording payment
  const handleExecutePayment = () => {
    if (!selectedInvoice) return;
    if (paymentAmount <= 0) {
      showToast("Payment amount must be greater than zero", "error");
      return;
    }

    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === selectedInvoice.id) {
          const newPaid = inv.amountPaid + paymentAmount;
          const newDue = Math.max(0, inv.grandTotal - newPaid);
          const newStatus: InvoiceStatus =
            newDue === 0 ? "paid" : newPaid > 0 ? "partial" : inv.status;

          const updated = {
            ...inv,
            amountPaid: newPaid,
            amountDue: newDue,
            status: newStatus,
          };
          if (selectedInvoice.id === inv.id) {
            setSelectedInvoice(updated);
          }
          return updated;
        }
        return inv;
      })
    );

    showToast(
      `Payment of ${formatCurrency(paymentAmount)} recorded for ${
        selectedInvoice.invoiceNumber
      }!`,
      "success"
    );
    setIsRecordPaymentOpen(false);
  };

  // Add line item to create invoice form
  const handleAddLineItem = () => {
    setNewItems((prev) => [
      ...prev,
      { description: "", quantity: 1, unitPrice: 0, taxRate: 10 },
    ]);
  };

  // Remove line item
  const handleRemoveLineItem = (index: number) => {
    if (newItems.length === 1) return;
    setNewItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Update line item
  const handleUpdateLineItem = (
    index: number,
    field: keyof Omit<InvoiceItem, "id" | "amount">,
    value: string | number
  ) => {
    setNewItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  // Calculate totals for new invoice modal
  const newInvoiceCalculations = useMemo(() => {
    let subtotal = 0;
    let taxTotal = 0;

    const items: InvoiceItem[] = newItems.map((item, index) => {
      const amount = item.quantity * item.unitPrice;
      const tax = amount * (item.taxRate / 100);
      subtotal += amount;
      taxTotal += tax;
      return {
        id: `item-${index}`,
        ...item,
        amount,
      };
    });

    const grandTotal = subtotal + taxTotal;
    return { items, subtotal, taxTotal, grandTotal };
  }, [newItems]);

  // Handle Save New Invoice
  const handleCreateInvoice = () => {
    const selectedClientObj = clients.find((c) => c.id === newClientId) || clients[0];
    const newInvoiceId = `inv-${Date.now()}`;
    const nextNum = Math.floor(100 + Math.random() * 900);
    const invoiceNumber = `INV-2026-${nextNum}`;

    const newInvoiceObj: Invoice = {
      id: newInvoiceId,
      invoiceNumber,
      clientId: selectedClientObj.id,
      clientName: selectedClientObj.name,
      clientCompany: selectedClientObj.companyName,
      clientEmail: selectedClientObj.email,
      issueDate: newIssueDate,
      dueDate: newDueDate,
      status: "pending",
      items: newInvoiceCalculations.items,
      subtotal: newInvoiceCalculations.subtotal,
      taxTotal: newInvoiceCalculations.taxTotal,
      discountTotal: 0,
      grandTotal: newInvoiceCalculations.grandTotal,
      amountPaid: 0,
      amountDue: newInvoiceCalculations.grandTotal,
      paymentTerms: newPaymentTerms,
      notes: newNotes,
      paymentLink: `https://pay.invoicify.io/${invoiceNumber.toLowerCase()}`,
    };

    setInvoices((prev) => [newInvoiceObj, ...prev]);
    showToast(`Invoice ${invoiceNumber} created successfully!`, "success");
    setIsCreateModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            Invoice Control Center
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-400">
              Live Feed
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Generate client invoices, track receivables, and execute real-time payment reconciliations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={() => showToast("Exporting all invoices as CSV...", "info")}
          >
            Export CSV
          </Button>
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setIsCreateModalOpen(true)}
          >
            Create Invoice
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassPanel className="relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Invoiced
            </span>
            <div className="h-9 w-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-white tracking-tight">
              {formatCurrency(computedKpis.totalInvoiced)}
            </h3>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <span className="text-emerald-400 font-semibold flex items-center">
                <TrendingUp className="h-3 w-3 mr-0.5" /> +14.2%
              </span>{" "}
              vs last month
            </p>
          </div>
        </GlassPanel>

        <GlassPanel className="relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Collected Revenue
            </span>
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-white tracking-tight">
              {formatCurrency(computedKpis.totalReceived)}
            </h3>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <span className="text-emerald-400 font-semibold">
                {computedKpis.paidCount} Paid Invoices
              </span>{" "}
              cleared
            </p>
          </div>
        </GlassPanel>

        <GlassPanel className="relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Outstanding Overdue
            </span>
            <div className="h-9 w-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-rose-400 tracking-tight">
              {formatCurrency(computedKpis.outstandingOverdue)}
            </h3>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <span className="text-rose-400 font-semibold">
                {computedKpis.overdueCount} Overdue
              </span>{" "}
              requiring reminder
            </p>
          </div>
        </GlassPanel>

        <GlassPanel className="relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Avg Payment Speed
            </span>
            <div className="h-9 w-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-white tracking-tight">
              {computedKpis.avgPaymentDays} Days
            </h3>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <span className="text-cyan-400 font-semibold">-2.1 days</span> vs industry benchmark
            </p>
          </div>
        </GlassPanel>
      </div>

      {/* Main Filter & Table Glass Panel */}
      <GlassPanel className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          {/* Status Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-900/80 rounded-xl border border-slate-800">
            {(
              [
                { id: "all", label: "All Invoices" },
                { id: "pending", label: "Pending" },
                { id: "overdue", label: "Overdue" },
                { id: "paid", label: "Paid" },
                { id: "partial", label: "Partial" },
                { id: "draft", label: "Draft" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id as InvoiceStatus | "all")}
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

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search Invoice # or Client..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>
        </div>

        {/* Invoices Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="pb-3 px-3">Invoice #</th>
                <th className="pb-3 px-3">Client</th>
                <th className="pb-3 px-3">Issue Date</th>
                <th className="pb-3 px-3">Due Date</th>
                <th className="pb-3 px-3">Amount</th>
                <th className="pb-3 px-3">Balance Due</th>
                <th className="pb-3 px-3">Status</th>
                <th className="pb-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No invoices match your search query or filter.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const badge = getStatusBadgeConfig(inv.status);
                  return (
                    <motion.tr
                      key={inv.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-slate-800/40 transition-colors cursor-pointer group"
                      onClick={() => handleOpenInspector(inv)}
                    >
                      <td className="py-3.5 px-3 font-bold text-white group-hover:text-violet-400 transition-colors">
                        {inv.invoiceNumber}
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-semibold text-slate-200">
                          {inv.clientCompany}
                        </p>
                        <p className="text-[11px] text-slate-400">{inv.clientName}</p>
                      </td>
                      <td className="py-3.5 px-3 text-slate-300">
                        {formatDate(inv.issueDate)}
                      </td>
                      <td className="py-3.5 px-3 text-slate-300">
                        {formatDate(inv.dueDate)}
                      </td>
                      <td className="py-3.5 px-3 font-bold text-white">
                        {formatCurrency(inv.grandTotal)}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-amber-300">
                        {inv.amountDue > 0 ? formatCurrency(inv.amountDue) : "$0.00"}
                      </td>
                      <td className="py-3.5 px-3">
                        <Badge variant={inv.status} />
                      </td>
                      <td
                        className="py-3.5 px-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          {inv.amountDue > 0 && (
                            <button
                              onClick={() => handleOpenRecordPayment(inv)}
                              title="Record Payment"
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 text-[11px] font-semibold transition-colors flex items-center gap-1"
                            >
                              <DollarSign className="h-3 w-3" /> Pay
                            </button>
                          )}
                          <button
                            onClick={() =>
                              showToast(
                                `Reminder sent to ${inv.clientEmail} for ${inv.invoiceNumber}`,
                                "info"
                              )
                            }
                            title="Send Email Reminder"
                            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                          >
                            <Send className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenInspector(inv)}
                            title="View Invoice"
                            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </GlassPanel>

      {/* Slide-over Invoice Inspector Drawer */}
      <AnimatePresence>
        {isInspectorOpen && selectedInvoice && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm"
              onClick={() => setIsInspectorOpen(false)}
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 right-0 z-50 w-full max-w-xl bg-[#0F172A] border-l border-slate-800 p-6 overflow-y-auto shadow-2xl flex flex-col justify-between"
            >
              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
                      Invoice Preview
                    </span>
                    <h2 className="text-xl font-extrabold text-white">
                      {selectedInvoice.invoiceNumber}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={selectedInvoice.status} size="md" />
                    <button
                      onClick={() => setIsInspectorOpen(false)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Client Info Grid */}
                <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-900/90 border border-slate-800">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">
                      Billed To
                    </span>
                    <p className="text-sm font-bold text-white mt-0.5">
                      {selectedInvoice.clientCompany}
                    </p>
                    <p className="text-xs text-slate-300">
                      {selectedInvoice.clientName}
                    </p>
                    <p className="text-xs text-slate-400">
                      {selectedInvoice.clientEmail}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">
                      Dates & Terms
                    </span>
                    <p className="text-xs text-slate-300 mt-1">
                      Issued:{" "}
                      <span className="font-semibold text-white">
                        {formatDate(selectedInvoice.issueDate)}
                      </span>
                    </p>
                    <p className="text-xs text-slate-300">
                      Due:{" "}
                      <span className="font-semibold text-rose-400">
                        {formatDate(selectedInvoice.dueDate)}
                      </span>
                    </p>
                    <p className="text-xs text-slate-400 mt-1 capitalize">
                      Terms: {selectedInvoice.paymentTerms.replace("_", " ")}
                    </p>
                  </div>
                </div>

                {/* Line Items Table */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Line Item Breakdown
                  </h3>
                  <div className="rounded-xl border border-slate-800 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-3">Description</th>
                          <th className="py-2.5 px-3 text-center">Qty</th>
                          <th className="py-2.5 px-3 text-right">Unit Price</th>
                          <th className="py-2.5 px-3 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
                        {selectedInvoice.items.map((item) => (
                          <tr key={item.id}>
                            <td className="py-2.5 px-3 font-medium text-white">
                              {item.description}
                            </td>
                            <td className="py-2.5 px-3 text-center text-slate-300">
                              {item.quantity}
                            </td>
                            <td className="py-2.5 px-3 text-right text-slate-300">
                              {formatCurrency(item.unitPrice)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold text-white">
                              {formatCurrency(item.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Summary Totals */}
                <div className="space-y-2 p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-200">
                      {formatCurrency(selectedInvoice.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Tax Total</span>
                    <span className="font-semibold text-slate-200">
                      {formatCurrency(selectedInvoice.taxTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Amount Paid</span>
                    <span className="font-semibold text-emerald-400">
                      -{formatCurrency(selectedInvoice.amountPaid)}
                    </span>
                  </div>
                  <div className="border-t border-slate-800 pt-2 flex justify-between text-sm font-bold">
                    <span className="text-white">Balance Due</span>
                    <span className="text-amber-300">
                      {formatCurrency(selectedInvoice.amountDue)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3 mt-6">
                {selectedInvoice.amountDue > 0 && (
                  <Button
                    variant="primary"
                    leftIcon={<DollarSign className="h-4 w-4" />}
                    onClick={() => {
                      setIsInspectorOpen(false);
                      handleOpenRecordPayment(selectedInvoice);
                    }}
                  >
                    Record Payment
                  </Button>
                )}
                <Button
                  variant="secondary"
                  leftIcon={<Download className="h-4 w-4" />}
                  onClick={() =>
                    showToast(
                      `Downloading PDF for ${selectedInvoice.invoiceNumber}...`,
                      "info"
                    )
                  }
                >
                  Download PDF
                </Button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Record Payment Modal */}
      <AnimatePresence>
        {isRecordPaymentOpen && selectedInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
              onClick={() => setIsRecordPaymentOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-md bg-[#0F172A] border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-emerald-400" />
                  Record Payment
                </h3>
                <button
                  onClick={() => setIsRecordPaymentOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Invoice
                  </label>
                  <input
                    type="text"
                    disabled
                    value={`${selectedInvoice.invoiceNumber} — ${selectedInvoice.clientCompany}`}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-400"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Payment Amount ($)
                  </label>
                  <input
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(Number(e.target.value))}
                    max={selectedInvoice.amountDue}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-emerald-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Max amount due: {formatCurrency(selectedInvoice.amountDue)}
                  </p>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Payment Channel
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="stripe">Stripe Online</option>
                    <option value="wire_transfer">Wire Transfer</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="ach">ACH Direct Debit</option>
                    <option value="paypal">PayPal</option>
                    <option value="cash">Cash / Offline</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
                <Button
                  variant="ghost"
                  onClick={() => setIsRecordPaymentOpen(false)}
                >
                  Cancel
                </Button>
                <Button variant="emerald" onClick={handleExecutePayment}>
                  Confirm Payment
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Invoice Studio Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
              onClick={() => setIsCreateModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-2xl bg-[#0F172A] border border-slate-800 rounded-2xl p-6 shadow-2xl my-8 space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Plus className="h-5 w-5 text-violet-400" />
                  Create New Client Invoice
                </h3>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Client & Date Selectors */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Select Client
                  </label>
                  <select
                    value={newClientId}
                    onChange={(e) => setNewClientId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-violet-500"
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.companyName} ({c.name})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={newIssueDate}
                    onChange={(e) => setNewIssueDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {/* Line Items Builder */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Line Items
                  </h4>
                  <button
                    type="button"
                    onClick={handleAddLineItem}
                    className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Item
                  </button>
                </div>

                <div className="space-y-2">
                  {newItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-center bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-xs"
                    >
                      <div className="col-span-5">
                        <input
                          type="text"
                          placeholder="Item description..."
                          value={item.description}
                          onChange={(e) =>
                            handleUpdateLineItem(idx, "description", e.target.value)
                          }
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-violet-500"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          placeholder="Qty"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            handleUpdateLineItem(
                              idx,
                              "quantity",
                              Number(e.target.value)
                            )
                          }
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-center text-slate-200 focus:outline-none focus:border-violet-500"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          placeholder="Price ($)"
                          min={0}
                          value={item.unitPrice}
                          onChange={(e) =>
                            handleUpdateLineItem(
                              idx,
                              "unitPrice",
                              Number(e.target.value)
                            )
                          }
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-right text-slate-200 focus:outline-none focus:border-violet-500"
                        />
                      </div>
                      <div className="col-span-2 text-right font-bold text-white">
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </div>
                      <div className="col-span-1 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveLineItem(idx)}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Calculation Display */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-200">
                    {formatCurrency(newInvoiceCalculations.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Tax (10%)</span>
                  <span className="font-semibold text-slate-200">
                    {formatCurrency(newInvoiceCalculations.taxTotal)}
                  </span>
                </div>
                <div className="border-t border-slate-800 pt-2 flex justify-between text-sm font-bold">
                  <span className="text-white">Grand Total</span>
                  <span className="text-violet-400">
                    {formatCurrency(newInvoiceCalculations.grandTotal)}
                  </span>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
                <Button
                  variant="ghost"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleCreateInvoice}>
                  Save & Issue Invoice
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
