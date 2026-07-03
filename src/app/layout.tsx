import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FIS Sunset Strategy",
  description: "FIS Sunset Strategy Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
