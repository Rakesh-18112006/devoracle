"use client";

import { useState, useEffect } from "react";
import { Database, Table, KeyRound, RefreshCw, Loader2 } from "lucide-react";

// ============================================================================
// Types
// ============================================================================

export interface Column {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey?: boolean;
}

export interface TableSchema {
  name: string;
  columns: Column[];
}

export interface DatabaseSchemaProps {
  tables?: TableSchema[];
  title?: string;
  data?: unknown;
}

// ============================================================================
// TableCard Component
// ============================================================================

function TableCard({ table }: { table: TableSchema }) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
      {/* Table Header */}
      <div className="flex items-center gap-2 px-4 py-3 bg-slate-700/50 border-b border-slate-700">
        <Table className="h-4 w-4 text-blue-400" />
        <span className="text-sm font-semibold text-white">{table.name}</span>
        <span className="text-xs text-slate-400 ml-auto">
          {table.columns.length} columns
        </span>
      </div>

      {/* Columns List */}
      <div className="divide-y divide-slate-700/50">
        {table.columns.map((column, index) => (
          <div
            key={index}
            className="flex items-center justify-between px-4 py-2 hover:bg-slate-700/30 transition-colors"
          >
            {/* Column Name */}
            <div className="flex items-center gap-2">
              {column.primaryKey && (
                <span className="flex items-center gap-1 px-1.5 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs font-medium rounded">
                  <KeyRound className="h-3 w-3" />
                  PK
                </span>
              )}
              <span className="text-sm text-slate-200">{column.name}</span>
              {column.nullable && (
                <span className="text-xs text-slate-500">?</span>
              )}
            </div>

            {/* Column Type */}
            <span className="text-xs font-mono text-slate-400 bg-slate-900/50 px-2 py-1 rounded">
              {column.type}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// Helper: Extract tables from various prop formats
// ============================================================================

function extractTables(props: Record<string, unknown>): TableSchema[] {
  // Direct tables array
  if (Array.isArray(props.tables) && props.tables.length > 0) {
    return props.tables as TableSchema[];
  }

  // Nested in data.tables
  if (props.data && typeof props.data === "object") {
    const data = props.data as Record<string, unknown>;
    if (Array.isArray(data.tables)) {
      return data.tables as TableSchema[];
    }
    // Double nested
    if (data.data && typeof data.data === "object") {
      const nested = data.data as Record<string, unknown>;
      if (Array.isArray(nested.tables)) {
        return nested.tables as TableSchema[];
      }
    }
  }

  return [];
}

// ============================================================================
// DatabaseSchema Component
// ============================================================================

export function DatabaseSchema(props: Record<string, unknown>) {
  const [fetchedTables, setFetchedTables] = useState<TableSchema[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [_hasFetched, setHasFetched] = useState(false);

  const title = (props.title as string) || "Database Schema";

  // Extract tables once from props
  const propsTables = extractTables(props);

  // Store initial props tables to prevent re-fetching
  const [initialPropsTables] = useState(() => propsTables);

  console.log("[DatabaseSchema] Props:", JSON.stringify(props, null, 2));
  console.log("[DatabaseSchema] Extracted tables:", propsTables.length);

  // Auto-fetch ONLY on mount if no tables from initial props
  useEffect(() => {
    if (initialPropsTables.length === 0) {
      console.log("[DatabaseSchema] No tables from props, auto-fetching...");
      setIsLoading(true);
      fetch("/api/mcp/database", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "getSchema" }),
      })
        .then((res) => res.json())
        .then((result) => {
          let tables: TableSchema[] = [];
          if (result?.data?.tables) tables = result.data.tables;
          else if (result?.tables) tables = result.tables;
          setFetchedTables(tables);
          setHasFetched(true);
        })
        .catch((err) => setError(err.message))
        .finally(() => setIsLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchSchema = async () => {
    if (isLoading) return; // Prevent double fetch
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/mcp/database", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "getSchema" }),
      });

      const result = await response.json();
      console.log("[DatabaseSchema] Fetch result:", result);

      // Extract tables from response
      let tables: TableSchema[] = [];
      if (result?.data?.tables) {
        tables = result.data.tables;
      } else if (result?.tables) {
        tables = result.tables;
      } else if (Array.isArray(result)) {
        tables = result;
      }

      console.log("[DatabaseSchema] Fetched tables count:", tables.length);
      setFetchedTables(tables);
      setHasFetched(true);
    } catch (err) {
      console.error("[DatabaseSchema] Fetch error:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch schema");
    } finally {
      setIsLoading(false);
    }
  };

  // Use props tables if available, otherwise use fetched tables
  const tables = propsTables.length > 0 ? propsTables : fetchedTables;
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 bg-slate-900/50">
        <Database className="h-4 w-4 text-purple-400" />
        <span className="text-sm font-medium text-slate-200">{title}</span>
        <span className="text-xs text-slate-500 ml-auto mr-2">
          {tables.length} {tables.length === 1 ? "table" : "tables"}
        </span>
        <button
          onClick={() => {
            setHasFetched(false);
            fetchSchema();
          }}
          disabled={isLoading}
          className="p-1.5 rounded-md hover:bg-slate-700 transition-colors text-slate-400 hover:text-white disabled:opacity-50"
          title="Refresh schema"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Tables Grid */}
      <div className="p-4">
        {isLoading ? (
          <div className="text-center py-8">
            <Loader2 className="h-8 w-8 text-purple-400 mx-auto mb-2 animate-spin" />
            <p className="text-slate-400 text-sm">Loading database schema...</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-400 text-sm mb-2">{error}</p>
            <button
              onClick={fetchSchema}
              className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white text-xs rounded-md transition-colors"
            >
              Retry
            </button>
          </div>
        ) : tables.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tables.map((table, index) => (
              <TableCard key={index} table={table} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Database className="h-8 w-8 text-slate-600 mx-auto mb-2" />
            <p className="text-slate-400 text-sm mb-2">No tables found</p>
            <button
              onClick={fetchSchema}
              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-xs rounded-md transition-colors"
            >
              Load Schema
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default DatabaseSchema;
