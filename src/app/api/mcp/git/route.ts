import { NextRequest, NextResponse } from "next/server";
import { GitMCP } from "@/mcp/servers/git";

// ============================================================================
// Types
// ============================================================================

type GitAction =
  | "init"
  | "commit"
  | "log"
  | "createBranch"
  | "checkout"
  | "status";

interface GitRequestBody {
  action: GitAction;
  message?: string;
  branchName?: string;
  limit?: number;
}

interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ============================================================================
// Git MCP Instance
// ============================================================================

const git = new GitMCP();

// ============================================================================
// POST Handler
// ============================================================================

export async function POST(
  request: NextRequest,
): Promise<NextResponse<APIResponse>> {
  try {
    const body = (await request.json()) as GitRequestBody;
    const { action, message, branchName, limit } = body;

    // Validate action
    if (!action) {
      return NextResponse.json(
        { success: false, error: "Action is required" },
        { status: 400 },
      );
    }

    // Route to correct method based on action
    switch (action) {
      case "init": {
        const result = await git.init();
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "commit": {
        if (!message) {
          return NextResponse.json(
            { success: false, error: "message is required for commit action" },
            { status: 400 },
          );
        }
        const result = await git.commit(message);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "log": {
        const result = await git.getLog(limit || 10);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "createBranch": {
        if (!branchName) {
          return NextResponse.json(
            {
              success: false,
              error: "branchName is required for createBranch action",
            },
            { status: 400 },
          );
        }
        const result = await git.createBranch(branchName);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "checkout": {
        if (!branchName) {
          return NextResponse.json(
            {
              success: false,
              error: "branchName is required for checkout action",
            },
            { status: 400 },
          );
        }
        const result = await git.checkout(branchName);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "status": {
        const result = await git.status();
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
            error: `Invalid action: ${action}. Valid actions are: init, commit, log, createBranch, checkout, status`,
          },
          { status: 400 },
        );
      }
    }
  } catch (error) {
    console.error("[Git API] Error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "An unexpected error occurred";

    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 },
    );
  }
}
