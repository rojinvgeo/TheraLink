import { API_BASE_URL, apiRequest } from './client';
import type { PlatformCheckoutOrder, PlatformPaymentRecord } from './centres';

export interface InvoiceItem {
  id: string;
  invoice_number: string;
  receipt_number: string;
  customer_name: string;
  customer_email: string;
  billing_address: string;
  customer_gstin: string;
  description: string;
  subtotal: string;
  gst_rate: string;
  gst_amount: string;
  total_amount: string;
  issued_at: string;
}

function getPortalAuthHeader(portal: 'centre' | 'partner'): Record<string, string> {
  const key = portal === 'centre' ? 'theralink_centre_token' : 'theralink_partner_token';
  const token = window.localStorage.getItem(key);
  return token ? { Authorization: `Token ${token}` } : {};
}

export async function getUserInvoices(portal: 'centre' | 'partner'): Promise<InvoiceItem[]> {
  return apiRequest<InvoiceItem[]>('/invoices/', {
    method: 'GET',
    headers: getPortalAuthHeader(portal),
  });
}

export async function downloadUserInvoice(
  invoiceId: string,
  invoiceNumber: string,
  portal: 'centre' | 'partner'
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/invoices/${invoiceId}/download/`, {
    method: 'GET',
    headers: getPortalAuthHeader(portal),
  });
  if (!response.ok) {
    throw new Error('Unable to download GST invoice PDF.');
  }
  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = `${invoiceNumber}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(blobUrl);
}

export async function renewPartnerSubscription(): Promise<PlatformCheckoutOrder> {
  return apiRequest<PlatformCheckoutOrder>('/partner/subscription/renew/', {
    method: 'POST',
    headers: getPortalAuthHeader('partner'),
  });
}

export async function verifyPartnerPlatformPayment(input: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature?: string;
  billing_address?: string;
  customer_gstin?: string;
}): Promise<{ success: boolean; payment: PlatformPaymentRecord; invoice?: InvoiceItem | null }> {
  return apiRequest<{ success: boolean; payment: PlatformPaymentRecord; invoice?: InvoiceItem | null }>(
    '/payments/verify/',
    {
      method: 'POST',
      headers: getPortalAuthHeader('partner'),
      body: JSON.stringify(input),
    }
  );
}
