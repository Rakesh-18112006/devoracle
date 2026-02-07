import { NextRequest, NextResponse } from "next/server";
import { HttpMCP, HttpMethod } from "@/mcp/servers/http";

// ============================================================================
// Types
// ============================================================================

type HttpAction = "request" | "get" | "post" | "put" | "delete";

interface HttpRequestBody {
  action: HttpAction;
  url?: string;
  method?: HttpMethod;
  headers?: Record<string, string>;
  body?: unknown;
}

interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ============================================================================
// HTTP MCP Instance
// ============================================================================

const http = new HttpMCP();

// ============================================================================
// POST Handler
// ============================================================================

export async function POST(
  request: NextRequest,
): Promise<NextResponse<APIResponse>> {
  try {
    const reqBody = (await request.json()) as HttpRequestBody;
    const { action, url, method, headers, body } = reqBody;

    // Validate action
    if (!action) {
      return NextResponse.json(
        { success: false, error: "Action is required" },
        { status: 400 },
      );
    }

    // Validate URL for all actions
    if (!url) {
      return NextResponse.json(
        { success: false, error: "url is required" },
        { status: 400 },
      );
    }

    // Route to correct method based on action
    switch (action) {
      case "request": {
        if (!method) {
          return NextResponse.json(
            { success: false, error: "method is required for request action" },
            { status: 400 },
          );
        }
        const result = await http.request(url, method, headers, body);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "get": {
        const result = await http.get(url, headers);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "post": {
        const result = await http.post(url, body, headers);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "put": {
        const result = await http.put(url, body, headers);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "delete": {
        const result = await http.delete(url, headers);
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
            error: `Invalid action: ${action}. Valid actions are: request, get, post, put, delete`,
          },
          { status: 400 },
        );
      }
    }
  } catch (error) {
    console.error("[HTTP API] Error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "An unexpected error occurred";

    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 },
    );
  }
}
