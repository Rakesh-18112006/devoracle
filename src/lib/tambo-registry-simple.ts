import { type TamboComponent } from "@tambo-ai/react";
import { z } from "zod";

// ============================================================================
// Component Imports
// ============================================================================

import { FileTreeView } from "@/components/generative/FileTreeView";
import { CodeEditor } from "@/components/generative/CodeEditor";
import { TerminalOutput } from "@/components/generative/TerminalOutput";
import { DatabaseSchema } from "@/components/generative/DatabaseSchema";
import { DeploymentSelector } from "@/components/generative/DeploymentSelector";
import { APITester } from "@/components/generative/APITester";
import { GitTimeline } from "@/components/generative/GitTimeline";

// ============================================================================
// Zod Schemas - Explicit keys only (no passthrough/record types)
// ============================================================================

const FileTreeViewPropsSchema = z.object({
  files: z.any().optional(),
  tree: z.any().optional(),
  structure: z.any().optional(),
  data: z.any().optional(),
});

const CodeEditorPropsSchema = z.object({
  code: z.string().optional(),
  language: z.string().optional(),
  filename: z.string().optional(),
  filepath: z.string().optional(),
  content: z.string().optional(),
  data: z.any().optional(),
});

const TerminalOutputPropsSchema = z.object({
  title: z.string().optional(),
  command: z.string().optional(),
  lines: z.any().optional(),
  stdout: z.string().optional(),
  stderr: z.string().optional(),
  output: z.string().optional(),
  data: z.any().optional(),
  success: z.boolean().optional(),
  exitCode: z.number().optional(),
});

const DatabaseSchemaPropsSchema = z.object({
  tables: z.any().optional(),
  title: z.string().optional(),
  data: z.any().optional(),
});

const DeploymentSelectorPropsSchema = z.object({
  projectName: z.string().optional(),
  projectType: z.string().optional(),
});

const APITesterPropsSchema = z.object({
  endpoint: z.string().optional(),
  method: z.enum(["GET", "POST", "PUT", "DELETE", "PATCH"]).optional(),
  headers: z.any().optional(),
  body: z.string().optional(),
  data: z.any().optional(),
  success: z.boolean().optional(),
});

const GitTimelinePropsSchema = z.object({
  commits: z.any().optional(),
  title: z.string().optional(),
  data: z.any().optional(),
  success: z.boolean().optional(),
});

// ============================================================================
// Minimal Component Registrations
// ============================================================================

export const simpleComponents: TamboComponent[] = [
  {
    name: "FileTreeView",
    description: `Renders a visual file/folder tree. ALWAYS use after filesystem_list tool.

CRITICAL: You MUST pass the actual files array, NOT null!

After calling filesystem_list and getting the result, extract data.files and pass it:

Example - if filesystem_list returned:
{ "success": true, "data": { "success": true, "files": [...array of files...] } }

Then render FileTreeView with:
{ "files": [...array of files from the result...] }

DO NOT pass null values. Extract the actual array from the tool result.

File format: { "name": "src", "type": "folder", "path": "src", "children": [...] }`,
    component: FileTreeView,
    propsSchema: FileTreeViewPropsSchema,
  },
  {
    name: "CodeEditor",
    description: `Renders code with syntax highlighting. Use after filesystem_read tool or when showing code.

CRITICAL: Pass filepath if you have the path - the component will auto-fetch the content!

If you have actual code content, pass it directly:
{ "code": "const x = 1;...", "filename": "app.js", "language": "javascript" }

If you only have the file path, just pass the path and the component will fetch it:
{ "filepath": "package.json", "filename": "package.json" }

You can also pass filepath even with content as a fallback:
{ "code": "...", "filepath": "package.json", "filename": "package.json" }

DO NOT pass null for code. Either pass actual content or pass filepath for auto-fetch.`,
    component: CodeEditor,
    propsSchema: CodeEditorPropsSchema,
  },
  {
    name: "TerminalOutput",
    description: `Renders terminal/command output. Use when showing command results.

CRITICAL: You MUST pass actual data, NOT null!

Props format:
{
  "title": "npm install",
  "lines": [
    { "type": "command", "text": "npm install" },
    { "type": "output", "text": "added 150 packages" }
  ]
}

Line types: "command" (green), "output" (white), "error" (red)`,
    component: TerminalOutput,
    propsSchema: TerminalOutputPropsSchema,
  },
  {
    name: "DatabaseSchema",
    description: `Renders database schema visualization with tables and columns. Use after database_schema tool.

CRITICAL: Pass the tables array from the tool result!

Example - if database_schema returned:
{ "success": true, "data": { "tables": [...] } }

Then render DatabaseSchema with:
{ "tables": [...array of tables...], "title": "My Database" }

Table format:
{
  "name": "users",
  "columns": [
    { "name": "id", "type": "INTEGER", "nullable": false, "primaryKey": true },
    { "name": "email", "type": "TEXT", "nullable": false }
  ]
}

The component auto-fetches schema if tables is empty/null.`,
    component: DatabaseSchema,
    propsSchema: DatabaseSchemaPropsSchema,
  },
  {
    name: "DeploymentSelector",
    description: `Shows an interactive UI for selecting a deployment platform. ALWAYS use this when user asks about deploying, hosting, or publishing their project.

Use this component for requests like:
- "Help me deploy my project"
- "Deploy to production"
- "Where can I host this?"
- "Publish my app"

Props:
{
  "projectName": "MyApp",
  "projectType": "Next.js"
}

The component shows options for Vercel, Netlify, Railway, AWS, and Docker with features comparison.
User can select a platform and click Deploy to open the platform's deployment page.

DO NOT try to deploy directly - ALWAYS show this UI first so user can choose.`,
    component: DeploymentSelector,
    propsSchema: DeploymentSelectorPropsSchema,
  },
  {
    name: "APITester",
    description: `Interactive API endpoint testing interface. ALWAYS use after http_request tool to show request/response details.

CRITICAL: Use this component to visualize HTTP request results!

After calling http_request and getting the result, render APITester to show:
- The endpoint URL and HTTP method
- Request headers and body
- Response status, headers, and body
- Response timing

Props - pass the tool result data:
{
  "data": { ...result from http_request tool... }
}

Or pass directly:
{
  "endpoint": "https://api.example.com/users",
  "method": "GET"
}

The component will display the API request/response in a beautiful UI.`,
    component: APITester,
    propsSchema: APITesterPropsSchema,
  },
  {
    name: "GitTimeline",
    description: `Shows git commit history in a timeline view. ALWAYS use after git_log tool to display commits.

CRITICAL: Use this component to visualize git commit history!

After calling git_log and getting the result, render GitTimeline to show:
- Commit hashes and messages
- Authors and dates
- Branch information

Props - pass the tool result data:
{
  "data": { ...result from git_log tool... }
}

Or pass commits directly:
{
  "commits": [
    { "hash": "abc123", "message": "Initial commit", "author": "John", "date": "2024-01-01" }
  ],
  "title": "Recent Commits"
}

The component will display commits in a beautiful timeline UI.`,
    component: GitTimeline,
    propsSchema: GitTimelinePropsSchema,
  },
];
export default simpleComponents;
