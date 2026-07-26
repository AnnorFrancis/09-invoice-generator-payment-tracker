export type InvoiceStatus = "paid" | "pending" | "overdue" | "draft" | "partial";
export type PaymentMethod = "credit_card" | "stripe" | "wire_transfer" | "ach" | "paypal" | "cash";
export type PaymentTerms = "due_on_receipt" | "net_15" | "net_20" | "net_30" | "net_60";

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number; // percentage e.g. 10
  amount: number; // qty * unitPrice
}

export interface Client {
  id: string;
  name: string;
  companyName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  taxId: string; // e.g. "VAT-90218"
  totalBilled: number;
  totalPaid: number;
  outstandingBalance: number;
  riskStatus: "low" | "medium" | "high";
  avatarColor: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string; // e.g. "INV-2026-041"
  clientId: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  items: InvoiceItem[];
  subtotal: number;
  taxTotal: number;
  discountTotal: number;
  grandTotal: number;
  amountPaid: number;
  amountDue: number;
  paymentTerms: PaymentTerms;
  notes?: string;
  paymentLink?: string;
}

export interface PaymentTransaction {
  id: string;
  transactionRef: string; // e.g. "TXN-8821-40"
  invoiceId: string;
  invoiceNumber: string;
  clientName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: "cleared" | "processing" | "refunded" | "failed";
  timestamp: string;
  notes?: string;
}

export interface InvoiceKpis {
  totalInvoiced: number;
  totalReceived: number;
  outstandingOverdue: number;
  avgPaymentDays: number;
  totalInvoicesCount: number;
  paidCount: number;
  pendingCount: number;
  overdueCount: number;
}
