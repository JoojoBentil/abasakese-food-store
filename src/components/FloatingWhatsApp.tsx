"use client";

import { MessageCircle } from "lucide-react";
import { buildWaMeUrl } from "@/lib/whatsapp";

export function FloatingWhatsApp({
  whatsappNumber,
  storeName,
}: {
  whatsappNumber: string;
  storeName: string;
}) {
  const url = buildWaMeUrl(
    whatsappNumber,
    `Hello ${storeName}! I would like to place an order or ask about your products.`
  );

  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-lg ring-4 ring-[#25D366]/20 transition-all hover:scale-105 hover:bg-[#1ebe5d]"
    >
      <MessageCircle className="h-5 w-5 fill-white" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  );
}
