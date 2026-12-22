// Owner-editable payment details for the Clarity Lab (price and bank account).
// Read by the public registration page; changed only by admins.

import { supabase } from "@/lib/supabase";

export interface PaymentSettings {
  price_ngn: number;
  bank: string;
  account_name: string;
  account_number: string;
}

export async function loadPaymentSettings(): Promise<PaymentSettings | null> {
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "clarity_payment")
    .maybeSingle();
  if (error) throw error;
  return (data?.value as PaymentSettings | undefined) ?? null;
}

export async function savePaymentSettings(s: PaymentSettings): Promise<void> {
  const { error } = await supabase.rpc("admin_save_payment_settings", {
    p_price: s.price_ngn,
    p_bank: s.bank,
    p_account_name: s.account_name,
    p_account_number: s.account_number,
  });
  if (error) throw error;
}

export const naira = (n: number | null | undefined) =>
  n == null ? "—" : `₦${Number(n).toLocaleString("en-NG")}`;
