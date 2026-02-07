import { NextRequest, NextResponse } from "next/server";
import { TerminalTool } from "@/tools/terminal";

// ============================================================================
// SECURITY WARNING
// ============================================================================
// ⚠️ CAUTION: This endpoint executes arbitrary shell commands.
// This is a significant security risk in production environments.
//
// Command injection vulnerabilities can allow attackers to:
// - Execute malicious code on the server
// - Access sensitive files and data
// - Compromise the entire system
//
// For production deployment:
// - Implement strict command whitelisting
// - Validate and sanitize all inputs
// - Use a sandboxed execution environment
// - Implement proper authentication and authorization
// - Rate limit requests
// - Log all command executions for auditing
//
// For hackathon/development purposes, this is kept permissive.
// ============================================================================

// ============================================================================
// Types
// ============================================================================

interface TerminalRequestBody {
  command: string;
  cwd?: string;
}

interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ============================================================================
// Terminal Tool Instance
// ============================================================================

const terminal = new TerminalTool();

// ============================================================================
// POST Handler
// ============================================================================

export async function POST(
  request: NextRequest,
): Promise<NextResponse<APIResponse>> {
  try {
    const body = (await request.json()) as TerminalRequestBody;
    const { command, cwd } = body;

    // Validate command
    if (!command) {
      return NextResponse.json(
        { success: false, error: "command is required" },
        { status: 400 },
      );
    }

    // Validate command is a string
    if (typeof command !== "string") {
      return NextResponse.json(
        { success: false, error: "command must be a string" },
        { status: 400 },
      );
    }

    // Execute the command
    const result = await terminal.execute(command, cwd);

    return NextResponse.json({
      success: result.success,
      data: result,
      error: result.error,
    });
  } catch (error) {
    console.error("[Terminal API] Error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "An unexpected error occurred";

    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 },
    );
  }
}
