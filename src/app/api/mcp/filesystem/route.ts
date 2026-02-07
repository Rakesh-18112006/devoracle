import { NextRequest, NextResponse } from "next/server";
import { FileSystemMCP } from "@/mcp/servers/filesystem";

// ============================================================================
// Types
// ============================================================================

type FileSystemAction = "create" | "read" | "list" | "delete" | "update";

interface FileSystemRequestBody {
  action: FileSystemAction;
  filepath?: string;
  content?: string;
  dirpath?: string;
}

interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ============================================================================
// File System MCP Instance
// ============================================================================

const fs = new FileSystemMCP();

// ============================================================================
// POST Handler
// ============================================================================

export async function POST(
  request: NextRequest,
): Promise<NextResponse<APIResponse>> {
  try {
    const body = (await request.json()) as FileSystemRequestBody;
    const { action, filepath, content, dirpath } = body;

    // Validate action
    if (!action) {
      return NextResponse.json(
        { success: false, error: "Action is required" },
        { status: 400 },
      );
    }

    // Route to correct method based on action
    switch (action) {
      case "create": {
        if (!filepath) {
          return NextResponse.json(
            { success: false, error: "filepath is required for create action" },
            { status: 400 },
          );
        }
        const result = await fs.createFile(filepath, content || "");
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "read": {
        if (!filepath) {
          return NextResponse.json(
            { success: false, error: "filepath is required for read action" },
            { status: 400 },
          );
        }
        const result = await fs.readFile(filepath);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "list": {
        if (!dirpath) {
          return NextResponse.json(
            { success: false, error: "dirpath is required for list action" },
            { status: 400 },
          );
        }
        const result = await fs.listFiles(dirpath);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "delete": {
        if (!filepath) {
          return NextResponse.json(
            { success: false, error: "filepath is required for delete action" },
            { status: 400 },
          );
        }
        const result = await fs.deleteFile(filepath);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "update": {
        if (!filepath) {
          return NextResponse.json(
            { success: false, error: "filepath is required for update action" },
            { status: 400 },
          );
        }
        if (content === undefined) {
          return NextResponse.json(
            { success: false, error: "content is required for update action" },
            { status: 400 },
          );
        }
        const result = await fs.updateFile(filepath, content);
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
            error: `Invalid action: ${action}. Valid actions are: create, read, list, delete, update`,
          },
          { status: 400 },
        );
      }
    }
  } catch (error) {
    console.error("[FileSystem API] Error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "An unexpected error occurred";

    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 },
    );
  }
}
