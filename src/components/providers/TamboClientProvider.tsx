"use client";

import { TamboProvider } from "@tambo-ai/react";
import { type ReactNode } from "react";
import { simpleComponents } from "@/lib/tambo-registry-simple";
import { tamboTools } from "@/lib/tambo-tools";

// ============================================================================
// Types
// ============================================================================

interface TamboClientProviderProps {
  children: ReactNode;
}

// ============================================================================
// Provider Component
// ============================================================================

export function TamboClientProvider({ children }: TamboClientProviderProps) {
  const apiKey = process.env.NEXT_PUBLIC_TAMBO_API_KEY || "";

  // Validate API key in development
  if (process.env.NODE_ENV === "development") {
    console.log("[DevOracle] API Key present:", !!apiKey);
    console.log("[DevOracle] Components:", simpleComponents.length);
    console.log("[DevOracle] Tools:", tamboTools.length);
  }

  if (!apiKey) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <h1 className="text-xl font-bold text-red-500">Missing API Key</h1>
          <p className="mt-2 text-slate-400">
            Please set NEXT_PUBLIC_TAMBO_API_KEY in .env.local
          </p>
        </div>
      </div>
    );
  }

  return (
    <TamboProvider
      apiKey={apiKey}
      components={simpleComponents}
      tools={tamboTools}
    >
      {children}
    </TamboProvider>
  );
}

export default TamboClientProvider;
