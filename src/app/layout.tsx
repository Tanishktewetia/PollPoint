import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "PollPoint — Your perspective matters",
    template: "%s | PollPoint",
  },
  description:
    "Share your perspective, take surveys, and earn points with PollPoint.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://pollpoint.vercel.app",
  ),
  openGraph: {
    title: "PollPoint — Ask better questions. Reward every answer.",
    description:
      "Build, approve and send surveys, draft them from documents with Gemini, and reward every completion from an append-only points ledger.",
    siteName: "PollPoint",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
