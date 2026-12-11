import type { Metadata } from "next";
import { StorefrontShell } from "@/components/StorefrontShell";
import { CartPageView } from "@/components/CartPageView";
import { getStoreSettings } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shopping Cart",
};

export default async function CartPage() {
  const settings = await getStoreSettings();

  return (
    <StorefrontShell>
      <CartPageView settings={settings} />
    </StorefrontShell>
  );
}
