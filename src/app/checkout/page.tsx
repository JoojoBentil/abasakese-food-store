import type { Metadata } from "next";
import { StorefrontShell } from "@/components/StorefrontShell";
import { CheckoutForm } from "@/components/CheckoutForm";
import { getStoreSettings } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout via WhatsApp",
};

export default async function CheckoutPage() {
  const settings = await getStoreSettings();

  return (
    <StorefrontShell>
      <CheckoutForm settings={settings} />
    </StorefrontShell>
  );
}
