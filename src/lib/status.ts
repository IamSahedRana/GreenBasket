export type BadgeTone = "default" | "secondary" | "destructive" | "outline";

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  ready: "Ready",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const ORDER_STATUS_TONE: Record<string, BadgeTone> = {
  pending: "secondary",
  confirmed: "default",
  processing: "default",
  ready: "default",
  out_for_delivery: "default",
  delivered: "secondary",
  cancelled: "destructive",
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
};

export const PAYMENT_STATUS_TONE: Record<string, BadgeTone> = {
  unpaid: "outline",
  paid: "secondary",
};

export function orderStatusLabel(status: string) {
  return ORDER_STATUS_LABELS[status] ?? status;
}

export function paymentStatusLabel(status: string) {
  return PAYMENT_STATUS_LABELS[status] ?? status;
}
