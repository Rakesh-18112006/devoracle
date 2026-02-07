import { NextRequest, NextResponse } from "next/server";
import { PackageManagerTool } from "@/tools/packageManager";

// ============================================================================
// Types
// ============================================================================

type PackageManagerAction = "install" | "getInstalled" | "update";

interface PackageManagerRequestBody {
  action: PackageManagerAction;
  packageName?: string;
  dev?: boolean;
  cwd?: string;
}

interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ============================================================================
// Package Manager Tool Instance
// ============================================================================

const pm = new PackageManagerTool();

// ============================================================================
// POST Handler
// ============================================================================

export async function POST(
  request: NextRequest,
): Promise<NextResponse<APIResponse>> {
  try {
    const body = (await request.json()) as PackageManagerRequestBody;
    const { action, packageName, dev, cwd } = body;

    // Validate action
    if (!action) {
      return NextResponse.json(
        { success: false, error: "Action is required" },
        { status: 400 },
      );
    }

    // Route to correct method based on action
    switch (action) {
      case "install": {
        if (!packageName) {
          return NextResponse.json(
            {
              success: false,
              error: "packageName is required for install action",
            },
            { status: 400 },
          );
        }
        const result = await pm.installPackage(packageName, dev ?? false, cwd);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "getInstalled": {
        const result = await pm.getInstalledPackages(cwd);
        return NextResponse.json({
          success: result.success,
          data: result,
          error: result.error,
        });
      }

      case "update": {
        if (!packageName) {
          return NextResponse.json(
            {
              success: false,
              error: "packageName is required for update action",
            },
            { status: 400 },
          );
        }
        const result = await pm.updatePackage(packageName, cwd);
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
            error: `Invalid action: ${action}. Valid actions are: install, getInstalled, update`,
          },
          { status: 400 },
        );
      }
    }
  } catch (error) {
    console.error("[Package Manager API] Error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "An unexpected error occurred";

    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 },
    );
  }
}
