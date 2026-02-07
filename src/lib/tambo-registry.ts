import { type TamboComponent } from "@tambo-ai/react";
import { z } from "zod";

// ============================================================================
// Component Imports
// ============================================================================

import { FileTreeView } from "@/components/generative/FileTreeView";
import { CodeEditor } from "@/components/generative/CodeEditor";
import { TerminalOutput } from "@/components/generative/TerminalOutput";
import { DatabaseSchema } from "@/components/generative/DatabaseSchema";
import { GitTimeline } from "@/components/generative/GitTimeline";
import { APITester } from "@/components/generative/APITester";
import { ConfirmDialog } from "@/components/interactable/ConfirmDialog";

// ============================================================================
// Zod Schemas for Component Props
// ============================================================================

/**
 * FileTreeView Props Schema - Flexible to handle tool output
 * All fields optional to handle any depth of nesting from tool output
 */
const FileNodeSchema = z.object({
  name: z.string().optional().describe("The name of the file or folder"),
  type: z
    .enum(["file", "folder"])
    .optional()
    .describe("Whether this is a file or folder"),
  path: z
    .string()
    .optional()
    .describe("The relative path to this file or folder"),
  children: z.array(z.any()).optional().describe("Child nodes"),
});

const FileTreeViewPropsSchema = z.object({
  files: z.array(z.any()).optional().describe("Array of file nodes"),
  data: z.any().optional().describe("Tool result data"),
  success: z.boolean().optional(),
});

/**
 * CodeEditor Props Schema
 */
const CodeEditorPropsSchema = z.object({
  code: z
    .string()
    .optional()
    .default("")
    .describe("The source code to display"),
  language: z
    .string()
    .optional()
    .default("text")
    .describe("Programming language for syntax highlighting"),
  filename: z
    .string()
    .optional()
    .default("untitled")
    .describe("The name of the file being displayed"),
  editable: z
    .boolean()
    .optional()
    .describe("Whether the code is editable by the user"),
  // Handle tool output
  data: z
    .object({
      content: z.string().optional(),
      success: z.boolean().optional(),
    })
    .optional(),
  success: z.boolean().optional(),
});

/**
 * TerminalOutput Props Schema
 */
const TerminalLineSchema = z.object({
  type: z.enum(["command", "output", "error"]).optional().default("output"),
  text: z.string().optional().default(""),
});

const TerminalOutputPropsSchema = z.object({
  lines: z
    .array(TerminalLineSchema)
    .optional()
    .describe("Array of terminal lines to display"),
  title: z
    .string()
    .optional()
    .describe("Optional title for the terminal window"),
  // Handle tool output
  data: z
    .object({
      stdout: z.string().optional(),
      stderr: z.string().optional(),
      exitCode: z.number().optional(),
      success: z.boolean().optional(),
    })
    .optional(),
  success: z.boolean().optional(),
  stdout: z.string().optional(),
  stderr: z.string().optional(),
});

/**
 * DatabaseSchema Props Schema
 */
const ColumnSchema = z.object({
  name: z.string().optional().default(""),
  type: z.string().optional().default("TEXT"),
  nullable: z.boolean().optional().default(true),
  primaryKey: z.boolean().optional(),
});

const TableSchemaDefinition = z.object({
  name: z.string().optional().default(""),
  columns: z.array(ColumnSchema).optional().default([]),
});

const DatabaseSchemaPropsSchema = z.object({
  tables: z
    .array(TableSchemaDefinition)
    .optional()
    .describe("Array of database table schemas"),
  title: z
    .string()
    .optional()
    .describe("Optional title for the schema display"),
  // Handle tool output
  data: z
    .object({
      tables: z.array(TableSchemaDefinition).optional(),
      success: z.boolean().optional(),
    })
    .optional(),
  success: z.boolean().optional(),
});

/**
 * GitTimeline Props Schema
 */
const CommitSchema = z.object({
  hash: z.string().optional().default(""),
  message: z.string().optional().default(""),
  author: z.string().optional().default("Unknown"),
  date: z.string().optional().default(""),
  branch: z.string().optional().default("main"),
});

const GitTimelinePropsSchema = z.object({
  commits: z
    .array(CommitSchema)
    .optional()
    .describe("Array of git commits to display"),
  title: z.string().optional().describe("Optional title for the timeline"),
  // Handle tool output
  data: z
    .object({
      commits: z.array(CommitSchema).optional(),
      success: z.boolean().optional(),
    })
    .optional(),
  success: z.boolean().optional(),
});

/**
 * APITester Props Schema
 */
const HeaderSchema = z.object({
  key: z.string().optional().default(""),
  value: z.string().optional().default(""),
});

const APITesterPropsSchema = z.object({
  endpoint: z
    .string()
    .optional()
    .describe("The API endpoint URL to test"),
  method: z
    .enum(["GET", "POST", "PUT", "DELETE", "PATCH"])
    .optional()
    .describe("HTTP method"),
  headers: z.array(HeaderSchema).optional().describe("Optional HTTP headers"),
  body: z.string().optional().describe("Optional request body as JSON string"),
  // Handle tool output format
  data: z
    .object({
      success: z.boolean().optional(),
      status: z.number().optional(),
      statusText: z.string().optional(),
      data: z.unknown().optional(),
      headers: z.record(z.string(), z.string()).optional(),
      duration: z.number().optional(),
      error: z.string().optional(),
      // Request info from tool
      requestUrl: z.string().optional(),
      requestMethod: z.enum(["GET", "POST", "PUT", "DELETE", "PATCH"]).optional(),
      requestHeaders: z.array(HeaderSchema).optional(),
      requestBody: z.string().optional(),
    })
    .optional(),
  success: z.boolean().optional(),
});

/**
 * ConfirmDialog Props Schema
 */
const ConfirmDialogPropsSchema = z.object({
  title: z
    .string()
    .optional()
    .default("Confirm Action")
    .describe("The title displayed at the top of the dialog"),
  message: z
    .string()
    .optional()
    .default("Are you sure?")
    .describe("The message shown in the dialog body"),
  confirmLabel: z.string().optional().describe("Label for the confirm button"),
  cancelLabel: z.string().optional().describe("Label for the cancel button"),
  destructive: z
    .boolean()
    .optional()
    .describe("Whether this is a destructive action"),
});

// ============================================================================
// Component Registrations
// ============================================================================

/**
 * All generative components registered with Tambo
 */
export const generativeComponents: TamboComponent[] = [
  {
    name: "FileTreeView",
    description:
      "Displays project file structure in a collapsible tree view. Use this to show directory structures, project layouts, or file hierarchies.",
    component: FileTreeView,
    propsSchema: FileTreeViewPropsSchema,
  },
  {
    name: "CodeEditor",
    description:
      "Displays code with syntax highlighting and copy functionality. Use this to show code snippets, file contents, or generated code.",
    component: CodeEditor,
    propsSchema: CodeEditorPropsSchema,
  },
  {
    name: "TerminalOutput",
    description:
      "Shows terminal command output with color-coded lines. Use this to display command execution results, build output, or shell interactions.",
    component: TerminalOutput,
    propsSchema: TerminalOutputPropsSchema,
  },
  {
    name: "DatabaseSchema",
    description:
      "Visualizes database schema with tables and columns. Use this to show database structure, table relationships, or schema designs.",
    component: DatabaseSchema,
    propsSchema: DatabaseSchemaPropsSchema,
  },
  {
    name: "GitTimeline",
    description:
      "Shows git commit history in a timeline view. Use this to display commit logs, branch history, or version control activity.",
    component: GitTimeline,
    propsSchema: GitTimelinePropsSchema,
  },
  {
    name: "APITester",
    description:
      "Interactive API endpoint testing interface. Use this to demonstrate API requests, show endpoint documentation, or test HTTP calls.",
    component: APITester,
    propsSchema: APITesterPropsSchema,
  },
  {
    name: "ConfirmDialog",
    description:
      "Shows a confirmation dialog for user actions. Use this before destructive operations like deleting files, overwriting content, or other irreversible actions.",
    component: ConfirmDialog,
    propsSchema: ConfirmDialogPropsSchema,
  },
];

// ============================================================================
// Registration Function
// ============================================================================

let isRegistered = false;

/**
 * Registers all generative components with Tambo.
 * Safe to call multiple times - will only register once.
 */
export function registerAllComponents(): void {
  if (isRegistered) {
    return;
  }

  // Log registration in development
  if (process.env.NODE_ENV === "development") {
    console.log(
      `[DevOracle] Registering ${generativeComponents.length} generative components`,
    );
  }

  isRegistered = true;
}

/**
 * Check if components have been registered
 */
export function isComponentsRegistered(): boolean {
  return isRegistered;
}

// ============================================================================
// Export Schemas (for external use)
// ============================================================================

export {
  FileTreeViewPropsSchema,
  CodeEditorPropsSchema,
  TerminalOutputPropsSchema,
  DatabaseSchemaPropsSchema,
  GitTimelinePropsSchema,
  APITesterPropsSchema,
};

// ============================================================================
// Default Export
// ============================================================================

export default generativeComponents;
