"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Plus,
  Search,
  Mail,
  Phone,
  Building2,
  DollarSign,
  Send,
  FileText,
  AlertCircle,
  ShieldCheck,
  Globe,
  MapPin,
  X,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { clients as initialClientList } from "@/data/mockInvoiceData";
import { Client } from "@/types/invoice";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";

export default function ClientsPage() {
  const { showToast } = useToast();

  const [clientList, setClientList] = useState<Client[]>(initialClientList);
  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState<"all" | "low" | "medium" | "high">("all");

  // Modal State for New Client
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState("");
  const [newContactPerson, setNewContactPerson] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newCountry, setNewCountry] = useState("");
  const [newTaxId, setNewTaxId] = useState("");
  const [newRiskStatus, setNewRiskStatus] = useState<"low" | "medium" | "high">("low");

  // Filtered Clients
  const filteredClients = useMemo(() => {
    return clientList.filter((client) => {
      const matchesSearch =
        client.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.email.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRisk = riskFilter === "all" ? true : client.riskStatus === riskFilter;

      return matchesSearch && matchesRisk;
    });
  }, [clientList, searchQuery, riskFilter]);

  // Handle Create New Client
  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanyName || !newContactPerson || !newEmail) {
      showToast("Please complete company name, contact person, and email.", "error");
      return;
    }

    const colorOptions = [
      "bg-blue-500",
      "bg-emerald-500",
      "bg-purple-500",
      "bg-amber-500",
      "bg-cyan-500",
      "bg-rose-500",
    ];

    const newClient: Client = {
      id: `cli-${Date.now()}`,
      name: newContactPerson,
      companyName: newCompanyName,
      email: newEmail,
      phone: newPhone || "+1 (555) 000-0000",
      address: newAddress || "100 Main St",
      city: newCity || "New York, NY",
      country: newCountry || "United States",
      taxId: newTaxId || "VAT-US-99000",
      totalBilled: 0,
      totalPaid: 0,
      outstandingBalance: 0,
      riskStatus: newRiskStatus,
      avatarColor: colorOptions[Math.floor(Math.random() * colorOptions.length)],
    };

    setClientList((prev) => [newClient, ...prev]);
    showToast(`Client ${newCompanyName} added successfully!`, "success");

    // Reset Form
    setNewCompanyName("");
    setNewContactPerson("");
    setNewEmail("");
    setNewPhone("");
    setNewAddress("");
    setNewCity("");
    setNewCountry("");
    setNewTaxId("");
    setNewRiskStatus("low");
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            Client Portfolio Directory
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400">
              {clientList.length} Active Accounts
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage client profiles, credit risk classification, total receivables, and statement dispatches.
          </p>
        </div>
        <div>
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setIsAddModalOpen(true)}
          >
            Add New Client
          </Button>
        </div>
      </div>

      {/* Filter & Search Header */}
      <GlassPanel className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Risk Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900/80 rounded-xl border border-slate-800">
          {(
            [
              { id: "all", label: "All Clients" },
              { id: "low", label: "Low Risk" },
              { id: "medium", label: "Medium Risk" },
              { id: "high", label: "High Risk" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setRiskFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                riskFilter === tab.id
                  ? "bg-violet-600 text-white shadow-lg shadow-violet-500/25"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search Company, Contact or Email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500"
          />
        </div>
      </GlassPanel>

      {/* Client Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClients.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400">
            No clients match your filter or search query.
          </div>
        ) : (
          filteredClients.map((client) => (
            <motion.div
              key={client.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <GlassPanel hoverEffect className="flex flex-col justify-between h-full space-y-4">
                {/* Header info */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-11 w-11 rounded-2xl ${client.avatarColor} text-white font-extrabold text-base flex items-center justify-center shadow-lg shrink-0`}
                    >
                      {client.companyName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base leading-snug">
                        {client.companyName}
                      </h3>
                      <p className="text-xs text-slate-300 font-medium">
                        {client.name}
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {client.taxId}
                      </p>
                    </div>
                  </div>
                  <Badge variant={client.riskStatus} />
                </div>

                {/* Contact metadata */}
                <div className="space-y-1.5 text-xs text-slate-400 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                    <span className="truncate text-slate-300">{client.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                    <span className="text-slate-300">{client.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                    <span className="truncate text-slate-400">
                      {client.city}, {client.country}
                    </span>
                  </div>
                </div>

                {/* Financial Totals */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
                  <div className="bg-slate-900/40 p-2 rounded-lg border border-slate-800/50">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                      Total Billed
                    </span>
                    <span className="text-xs font-bold text-white">
                      {formatCurrency(client.totalBilled)}
                    </span>
                  </div>
                  <div className="bg-slate-900/40 p-2 rounded-lg border border-slate-800/50">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                      Total Paid
                    </span>
                    <span className="text-xs font-bold text-emerald-400">
                      {formatCurrency(client.totalPaid)}
                    </span>
                  </div>
                  <div className="bg-slate-900/40 p-2 rounded-lg border border-slate-800/50">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                      Balance
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        client.outstandingBalance > 0
                          ? "text-rose-400"
                          : "text-slate-400"
                      }`}
                    >
                      {formatCurrency(client.outstandingBalance)}
                    </span>
                  </div>
                </div>

                {/* Quick Action Buttons */}
                <div className="pt-2 flex items-center justify-between gap-2">
                  <button
                    onClick={() =>
                      showToast(
                        `Account statement generated and emailed to ${client.email}`,
                        "success"
                      )
                    }
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 border border-slate-700"
                  >
                    <FileText className="h-3 w-3" /> Statement
                  </button>

                  <button
                    onClick={() =>
                      showToast(
                        `Payment reminder sent to ${client.name} (${client.email})`,
                        "info"
                      )
                    }
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 border border-slate-700"
                  >
                    <Send className="h-3 w-3" /> Reminder
                  </button>

                  <button
                    onClick={() =>
                      showToast(`Navigating to invoices for ${client.companyName}...`, "info")
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-violet-600/20 text-violet-300 hover:bg-violet-600/30 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 border border-violet-500/30"
                  >
                    Invoices <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              </GlassPanel>
            </motion.div>
          ))
        )}
      </div>

      {/* Add New Client Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
              onClick={() => setIsAddModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-lg bg-[#0F172A] border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4 my-8"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-violet-400" />
                  Add New Client Profile
                </h3>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateClient} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Acme Global Inc"
                      value={newCompanyName}
                      onChange={(e) => setNewCompanyName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-violet-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">
                      Contact Person *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Jane Doe"
                      value={newContactPerson}
                      onChange={(e) => setNewContactPerson(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-violet-500"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      placeholder="billing@company.com"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-violet-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      placeholder="+1 (555) 000-0000"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    placeholder="100 Technology Parkway"
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">
                      City / State
                    </label>
                    <input
                      type="text"
                      placeholder="San Francisco, CA"
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">
                      Country
                    </label>
                    <input
                      type="text"
                      placeholder="United States"
                      value={newCountry}
                      onChange={(e) => setNewCountry(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">
                      Tax ID / VAT
                    </label>
                    <input
                      type="text"
                      placeholder="VAT-US-12345"
                      value={newTaxId}
                      onChange={(e) => setNewTaxId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Credit Risk Classification
                  </label>
                  <select
                    value={newRiskStatus}
                    onChange={(e) =>
                      setNewRiskStatus(e.target.value as "low" | "medium" | "high")
                    }
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-violet-500"
                  >
                    <option value="low">Low Risk (Standard Net 30)</option>
                    <option value="medium">Medium Risk (Requires Net 15 / Reminders)</option>
                    <option value="high">High Risk (Requires Upfront Deposit / Net 0)</option>
                  </select>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
                  <Button variant="ghost" type="button" onClick={() => setIsAddModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" type="submit">
                    Save Client Profile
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
