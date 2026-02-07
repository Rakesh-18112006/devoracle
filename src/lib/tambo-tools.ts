import { TamboTool } from "@tambo-ai/react";
import { z } from "zod";

// ============================================================================
// Types
// ============================================================================

interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ============================================================================
// Helper Function
// ============================================================================

/**
 * Make a POST request to an API route and return parsed JSON
 */
async function apiRequest<T>(
  url: string,
  body: Record<string, unknown>,
): Promise<APIResponse<T>> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    return response.json() as Promise<APIResponse<T>>;
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Request failed",
    };
  }
}

// Simple output schema for all tools
const simpleOutputSchema = z.object({
  success: z.boolean(),
  data: z.unknown().optional(),
  error: z.string().optional(),
});

// ============================================================================
// Filesystem Tools
// ============================================================================

/**
 * Create a new file with content
 */
export const filesystemCreateTool: TamboTool = {
  name: "filesystem_create",
  description:
    "Create a new file with the specified content at the given path. Creates parent directories if needed.",
  tool: async (params: { filepath: string; content: string }) => {
    return apiRequest("/api/mcp/filesystem", {
      action: "create",
      filepath: params.filepath,
      content: params.content,
    });
  },
  inputSchema: z.object({
    filepath: z.string().describe("The path where the file should be created"),
    content: z.string().describe("The content to write to the file"),
  }),
  outputSchema: simpleOutputSchema,
};

/**
 * Read file content
 */
export const filesystemReadTool: TamboTool = {
  name: "filesystem_read",
  description: "Read the content of a file at the specified path.",
  tool: async (params: { filepath: string }) => {
    return apiRequest("/api/mcp/filesystem", {
      action: "read",
      filepath: params.filepath,
    });
  },
  inputSchema: z.object({
    filepath: z.string().describe("The path of the file to read"),
  }),
  outputSchema: simpleOutputSchema,
};

/**
 * List files and directories
 */
export const filesystemListTool: TamboTool = {
  name: "filesystem_list",
  description:
    "List all files and directories at the specified path. Returns a tree structure.",
  tool: async (params: { dirpath: string }) => {
    return apiRequest("/api/mcp/filesystem", {
      action: "list",
      dirpath: params.dirpath,
    });
  },
  inputSchema: z.object({
    dirpath: z.string().describe("The directory path to list contents of"),
  }),
  outputSchema: simpleOutputSchema,
};

// ============================================================================
// Git Tools
// ============================================================================

/**
 * Commit changes to git
 */
export const gitCommitTool: TamboTool = {
  name: "git_commit",
  description:
    "Stage all changes and commit them to git with the specified message.",
  tool: async (params: { message: string }) => {
    return apiRequest("/api/mcp/git", {
      action: "commit",
      message: params.message,
    });
  },
  inputSchema: z.object({
    message: z.string().describe("The commit message describing the changes"),
  }),
  outputSchema: simpleOutputSchema,
};

/**
 * Get git commit history
 */
export const gitLogTool: TamboTool = {
  name: "git_log",
  description:
    "Get the git commit history. Returns recent commits with hash, message, author, and date.",
  tool: async (params: { limit?: number }) => {
    return apiRequest("/api/mcp/git", {
      action: "log",
      limit: params.limit || 10,
    });
  },
  inputSchema: z.object({
    limit: z
      .number()
      .optional()
      .describe("Maximum number of commits to return (default: 10)"),
  }),
  outputSchema: simpleOutputSchema,
};

// ============================================================================
// Database Tools
// ============================================================================

/**
 * Get database schema
 */
export const databaseSchemaTool: TamboTool = {
  name: "database_schema",
  description:
    "Get the schema of all tables in the database. Returns table names and their columns.",
  tool: async () => {
    return apiRequest("/api/mcp/database", {
      action: "getSchema",
    });
  },
  inputSchema: z.object({}),
  outputSchema: simpleOutputSchema,
};

// ============================================================================
// Terminal Tools
// ============================================================================

/**
 * Execute a terminal command
 */
export const terminalExecuteTool: TamboTool = {
  name: "terminal_execute",
  description:
    "Execute a shell command in the terminal. Returns stdout and stderr.",
  tool: async (params: { command: string; cwd?: string }) => {
    return apiRequest("/api/tools/terminal", {
      command: params.command,
      cwd: params.cwd,
    });
  },
  inputSchema: z.object({
    command: z.string().describe("The shell command to execute"),
    cwd: z
      .string()
      .optional()
      .describe("Working directory for the command (optional)"),
  }),
  outputSchema: simpleOutputSchema,
};

// ============================================================================
// HTTP Tools
// ============================================================================

/**
 * Make an HTTP request
 */
export const httpRequestTool: TamboTool = {
  name: "http_request",
  description:
    "Make an HTTP request to any URL. Supports GET, POST, PUT, DELETE, PATCH methods.",
  tool: async (params: {
    url: string;
    method: string;
    headers?: Array<{ key: string; value: string }>;
    body?: string;
  }) => {
    // Convert headers array to object
    const headersObj: Record<string, string> = {};
    if (params.headers) {
      params.headers.forEach((h) => {
        headersObj[h.key] = h.value;
      });
    }

    const result = await apiRequest("/api/mcp/http", {
      action: "request",
      url: params.url,
      method: params.method,
      headers: headersObj,
      body: params.body,
    });

    // Include request info in the response for the APITester component
    return {
      ...result,
      data: {
        ...(result.data as object),
        requestUrl: params.url,
        requestMethod: params.method,
        requestHeaders: params.headers,
        requestBody: params.body,
      },
    };
  },
  inputSchema: z.object({
    url: z.string().describe("The URL to make the request to"),
    method: z
      .enum(["GET", "POST", "PUT", "DELETE", "PATCH"])
      .describe("HTTP method"),
    headers: z
      .array(
        z.object({
          key: z.string().describe("Header name"),
          value: z.string().describe("Header value"),
        }),
      )
      .optional()
      .describe("Request headers as key-value pairs"),
    body: z.string().optional().describe("Request body (for POST, PUT, PATCH)"),
  }),
  outputSchema: simpleOutputSchema,
};

// ============================================================================
// Export All Tools
// ============================================================================

export const tamboTools: TamboTool[] = [
  filesystemCreateTool,
  filesystemReadTool,
  filesystemListTool,
  gitCommitTool,
  gitLogTool,
  databaseSchemaTool,
  terminalExecuteTool,
  httpRequestTool,
];

export default tamboTools;
