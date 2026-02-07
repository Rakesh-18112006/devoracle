import { NextRequest, NextResponse } from "next/server";
import { DatabaseMCP, ColumnDefinition } from "@/mcp/servers/database-sqlite";

// ============================================================================
// Types
// ============================================================================

type DatabaseAction = "query" | "getSchema" | "createTable";

interface DatabaseRequestBody {
  action: DatabaseAction;
  sql?: string;
  params?: (string | number | boolean | null)[];
  tableName?: string;
  columns?: ColumnDefinition[];
}

interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ============================================================================
// POST Handler
// ============================================================================

export async function POST(
  request: NextRequest,
): Promise<NextResponse<APIResponse>> {
  // Create instance in handler for proper connection management
  const db = new DatabaseMCP();

  try {
    const body = (await request.json()) as DatabaseRequestBody;
    const { action, sql, params, tableName, columns } = body;

    // Validate action
    if (!action) {
      return NextResponse.json(
        { success: false, error: "Action is required" },
        { status: 400 },
      );
    }

    // Route to correct method based on action
    switch (action) {
      case "query": {
        if (!sql) {
          return NextResponse.json(
            { success: false, error: "sql is required for query action" },
            { status: 400 },
          );
        }
        const result = await db.query(sql, params);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "getSchema": {
        const result = await db.getSchema();
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "createTable": {
        if (!tableName) {
          return NextResponse.json(
            {
              success: false,
              error: "tableName is required for createTable action",
            },
            { status: 400 },
          );
        }
        if (!columns || columns.length === 0) {
          return NextResponse.json(
            {
              success: false,
              error: "columns array is required for createTable action",
            },
            { status: 400 },
          );
        }
        const result = await db.createTable(tableName, columns);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      default: {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid action: ${action}. Valid actions are: query, getSchema, createTable`,
          },
          { status: 400 },
        );
      }
    }
  } catch (error) {
    console.error("[Database API] Error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "An unexpected error occurred";

    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 },
    );
  } finally {
    // Always close the database connection
    await db.close();
  }
}
