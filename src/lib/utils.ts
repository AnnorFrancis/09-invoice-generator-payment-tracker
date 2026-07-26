import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { InvoiceStatus, PaymentMethod } from "@/types/invoice";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function getStatusBadgeConfig(status: InvoiceStatus) {
  switch (status) {
    case "paid":
      return {
        label: "Paid",
        bg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
        dotBg: "bg-emerald-400",
      };
    case "pending":
      return {
        label: "Pending",
        bg: "bg-amber-500/10 border-amber-500/20 text-amber-400",
        dotBg: "bg-amber-400",
      };
    case "overdue":
      return {
        label: "Overdue",
        bg: "bg-rose-500/10 border-rose-500/20 text-rose-400",
        dotBg: "bg-rose-400",
      };
    case "partial":
      return {
        label: "Partial",
        bg: "bg-cyan-500/10 border-cyan-500/20 text-cyan-400",
        dotBg: "bg-cyan-400",
      };
    case "draft":
    default:
      return {
        label: "Draft",
        bg: "bg-slate-500/10 border-slate-500/20 text-slate-400",
        dotBg: "bg-slate-400",
      };
  }
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case "credit_card":
      return "Credit Card";
    case "stripe":
      return "Stripe Online";
    case "wire_transfer":
      return "Wire Transfer";
    case "ach":
      return "ACH Direct Debit";
    case "paypal":
      return "PayPal";
    case "cash":
      return "Cash / Offline";
    default:
      return method;
  }
}
