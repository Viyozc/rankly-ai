import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rankly — Amazon FBA Listing Audit & AI Rewrite",
  description:
    "Free Amazon listing readiness audit (0–100) with a COSMO AI-search-readiness score, plus AI rewrites tuned for ranking.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
