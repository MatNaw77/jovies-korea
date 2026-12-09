import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar/navbar";
import Footer from "@/components/footer/Footer";
import CartDrawer from "@/components/cart/CartDrawer";
import { CartProvider } from "@/lib/cart-context";
import { SanityLive } from "@/sanity/lib/live";
import { getCurrentUser } from "@/lib/auth";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Jovies Korea", template: "%s | Jovies Korea" },
  description:
    "Thời trang Hàn Quốc chính hãng — streetwear tối giản, form oversize và phong cách cá tính đậm chất Seoul.",
  openGraph: {
    siteName: "Jovies Korea",
    type: "website",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const current = await getCurrentUser();
  const user = current ? { name: current.name, role: current.role } : null;
  return (
    <html lang="vi">
      <body className={`${geist.variable} antialiased min-h-screen flex flex-col`}>
        <CartProvider canSeePrices={!!user}>
          <Navbar user={user} />
          <CartDrawer />
          <main className="flex-1 pt-16">{children}</main>
          <Footer />
        </CartProvider>
        <SanityLive />
      </body>
    </html>
  );
}
