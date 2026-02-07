import type { Metadata } from "next";
import type { ReactNode } from "react";
import { TamboClientProvider } from "@/components/providers/TamboClientProvider";
import { TamboInitializer } from "@/components/providers/TamboInitializer";
import "./globals.css";

// ============================================================================
// Metadata
// ============================================================================

export const metadata: Metadata = {
  title: "DevOracle - AI Development Assistant",
  description:
    "An intelligent AI-powered development assistant with access to file system, " +
    "git operations, database management, Docker, terminal commands, and API testing.",
  keywords: [
    "AI",
    "development",
    "assistant",
    "coding",
    "git",
    "docker",
    "database",
    "terminal",
  ],
  authors: [{ name: "DevOracle" }],
  openGraph: {
    title: "DevOracle - AI Development Assistant",
    description: "An intelligent AI-powered development assistant",
    type: "website",
  },
};

// ============================================================================
// Types
// ============================================================================

interface RootLayoutProps {
  children: ReactNode;
}

// ============================================================================
// Root Layout Component
// ============================================================================

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <TamboClientProvider>
          <TamboInitializer>{children}</TamboInitializer>
        </TamboClientProvider>
      </body>
    </html>
  );
}
