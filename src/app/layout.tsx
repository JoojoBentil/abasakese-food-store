import type { Metadata } from "next";
import { CartProvider } from "@/context/CartContext";
import { ThemeProvider } from "@/context/ThemeContext";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ABASAKESE FOOD STORE | Quality Ghanaian Groceries Delivered",
    template: "%s | ABASAKESE FOOD STORE",
  },
  description:
    "Shop quality Ghanaian food products, cooking oils, perfumed rice, canned foods, beverages, and everyday groceries in Ghana Cedis (GH₵) with fast WhatsApp ordering.",
  icons: {
    icon: [{ url: "/images/logo.jpeg", type: "image/jpeg" }],
    shortcut: ["/images/logo.jpeg"],
    apple: [{ url: "/images/logo.jpeg", type: "image/jpeg" }],
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('abasakese_theme');
    if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#f9fafb] text-[#1f2937] antialiased dark:bg-[#0b1116] dark:text-gray-100">
        <ThemeProvider>
          <CartProvider>{children}</CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
