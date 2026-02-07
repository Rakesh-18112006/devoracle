"use client";

import { useEffect, type ReactNode } from "react";
import { registerAllComponents } from "@/lib/tambo-registry";

// ============================================================================
// Types
// ============================================================================

interface TamboInitializerProps {
  children: ReactNode;
}

// ============================================================================
// TamboInitializer Component
// ============================================================================

/**
 * Client component that initializes Tambo component registry on mount.
 * This ensures all generative components are registered when the app loads.
 */
export function TamboInitializer({ children }: TamboInitializerProps) {
  useEffect(() => {
    registerAllComponents();
  }, []);

  return <>{children}</>;
}

export default TamboInitializer;
