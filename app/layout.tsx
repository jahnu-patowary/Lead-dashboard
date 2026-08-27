import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lead Dashboard",
  description: "Lead management and pipeline dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg text-text font-body">{children}</body>
    </html>
  );
}
