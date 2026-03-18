import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AgentAudit — AI Agent Observability & Cost Control",
  description:
    "The control plane for your AI agents. Monitor costs, catch failures, and audit every decision your agents make — before they cost you.",
  openGraph: {
    title: "AgentAudit",
    description: "The control plane for your AI agents.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={geist.className}>{children}</body>
    </html>
  );
}
