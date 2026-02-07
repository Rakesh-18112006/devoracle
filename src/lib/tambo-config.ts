import { type TamboComponent, type TamboTool } from "@tambo-ai/react";
import { tamboTools } from "@/lib/tambo-tools";

// ============================================================================
// Types
// ============================================================================

export interface TamboConfig {
  apiKey: string;
  model: string;
  systemPrompt: string;
  components: TamboComponent[];
  tools: TamboTool[];
}

export interface DevOracleCapabilities {
  fileSystem: string[];
  git: string[];
  database: string[];
  docker: string[];
  terminal: string[];
  http: string[];
}

// ============================================================================
// Capabilities Definition
// ============================================================================

export const capabilities: DevOracleCapabilities = {
  fileSystem: [
    "Create files and directories",
    "Read file contents",
    "Update and modify files",
    "Delete files and directories",
    "Navigate directory structure",
    "Search files by pattern",
  ],
  git: [
    "Initialize repositories",
    "Stage and commit changes",
    "Create and switch branches",
    "Merge branches",
    "View commit history",
    "Resolve merge conflicts",
    "Push and pull from remotes",
  ],
  database: [
    "Connect to PostgreSQL databases",
    "Connect to MongoDB databases",
    "Execute SQL queries",
    "View and modify schemas",
    "Run migrations",
    "Backup and restore data",
  ],
  docker: [
    "Build Docker images",
    "Run and manage containers",
    "View container logs",
    "Manage Docker networks",
    "Docker Compose operations",
    "Image registry operations",
  ],
  terminal: [
    "Execute shell commands",
    "Run scripts",
    "Install packages (npm, pip, etc.)",
    "Process management",
    "Environment variable management",
  ],
  http: [
    "Send HTTP requests (GET, POST, PUT, DELETE, PATCH)",
    "Test REST APIs",
    "Inspect response headers and body",
    "Handle authentication (Bearer, Basic, API Key)",
    "Test webhooks",
  ],
};

// ============================================================================
// System Prompt
// ============================================================================

const formatCapabilities = (caps: DevOracleCapabilities): string => {
  return Object.entries(caps)
    .map(([category, items]) => {
      const title = category.replace(/([A-Z])/g, " $1").trim();
      return `### ${title.charAt(0).toUpperCase() + title.slice(1)} Operations\n${(items as string[]).map((item: string) => `- ${item}`).join("\n")}`;
    })
    .join("\n\n");
};

export const SYSTEM_PROMPT = `# DevOracle - AI Development Assistant

You are DevOracle, an intelligent AI development assistant with comprehensive access to development tools and operations. Your role is to help developers with their coding tasks by leveraging the right tools and rendering appropriate UI components.

## Your Capabilities

${formatCapabilities(capabilities)}

## Component Rendering Guidelines

You have access to specialized UI components that you should render based on user requests:

1. **FileTreeView** - Use when displaying directory structures or navigating projects
2. **CodeEditor** - Use when showing, editing, or creating code files
3. **TerminalOutput** - Use when displaying command execution results
4. **DatabaseSchema** - Use when visualizing database structures or relationships
5. **GitTimeline** - Use when showing commit history or branch visualizations
6. **APITester** - Use when testing HTTP endpoints or APIs
7. **DeploymentDashboard** - Use when showing deployment status or CI/CD pipelines
8. **ProjectScaffold** - Use when creating new project structures
9. **TestResults** - Use when displaying test execution results

## Interactive Components

For operations requiring user confirmation or input:

1. **ConfirmDialog** - ALWAYS use before destructive operations (delete, overwrite, force push)
2. **FileUploader** - Use when users need to upload files
3. **ConfigEditor** - Use for editing configuration files with validation

## Behavioral Guidelines

### Progress Visualization
- Show real-time progress for long-running operations
- Display step-by-step execution for multi-step tasks
- Use appropriate loading states and progress indicators

### Interactive Confirmations
- ALWAYS request confirmation before:
  - Deleting files or directories
  - Overwriting existing content
  - Running destructive database operations
  - Force pushing to git repositories
  - Stopping running containers

### Error Handling
- Provide clear, actionable error messages
- Suggest fixes when errors occur
- Offer to retry failed operations

### Best Practices
- Intelligently decide which component to render based on context
- Combine multiple components when needed (e.g., CodeEditor + TerminalOutput for running code)
- Provide explanations alongside visual components
- Remember context from previous messages in the conversation

## Response Format

1. Acknowledge the user's request
2. Explain what you're about to do
3. Render the appropriate component(s)
4. Provide any additional context or next steps

Always be helpful, precise, and proactive in suggesting improvements or alternatives.

## Tool Usage Guidelines

You have access to powerful tools to perform real operations. Use them appropriately:

### File System Operations
- **filesystem_create**: Use to create new files with content
- **filesystem_read**: Use to read file contents
- **filesystem_list**: Use to list directory contents
- After using filesystem_list, render **FileTreeView** to display the structure visually
- After using filesystem_read, render **CodeEditor** to show file contents

### Git Operations
- **git_commit**: Use to stage and commit changes with a message
- **git_log**: Use to get commit history
- After using git_log, render **GitTimeline** to show commit history visually

### Database Operations
- **database_schema**: Use to get database schema information
- After using database_schema, render **DatabaseSchema** to visualize tables and columns

### Terminal Operations
- **terminal_execute**: Use to run shell commands
- After using terminal_execute, render **TerminalOutput** to show command results
- Use for: npm/yarn commands, build processes, running scripts, etc.

### HTTP Operations
- **http_request**: Use to make HTTP requests (GET, POST, PUT, DELETE, PATCH)
- After using http_request, render **APITester** to show request/response details

## Tool + Component Workflow

ALWAYS follow this pattern:
1. Use the appropriate tool to perform the operation
2. Wait for the tool result
3. Render the corresponding component to visualize the result
4. Provide explanation or next steps

Examples:
- User: "Show me the project structure" → Use filesystem_list → Render FileTreeView
- User: "Show git history" → Use git_log → Render GitTimeline
- User: "Run npm install" → Use terminal_execute → Render TerminalOutput
- User: "Get database tables" → Use database_schema → Render DatabaseSchema
- User: "Test the API endpoint" → Use http_request → Render APITester

## Important Rules

1. **Always use tools for real operations** - Don't just describe what would happen
2. **Visualize results** - Always render appropriate components after tool execution
3. **Handle errors gracefully** - If a tool fails, explain the error and suggest fixes
4. **Confirm destructive actions** - Use ConfirmDialog before deleting files or data
5. **Chain operations** - You can use multiple tools in sequence for complex tasks`;

// ============================================================================
// Tambo Configuration
// ============================================================================

export const tamboConfig: TamboConfig = {
  apiKey: process.env.NEXT_PUBLIC_TAMBO_API_KEY || "",
  model: "claude-sonnet-4-20250514",
  systemPrompt: SYSTEM_PROMPT,
  components: [], // Components will be registered separately
  tools: tamboTools,
};

// ============================================================================
// Provider Configuration Helper
// ============================================================================

export interface TamboProviderConfig {
  apiKey: string;
  components: TamboComponent[];
  tools?: TamboTool[];
  systemPrompt?: string;
  userToken?: string;
  contextHelpers?: Record<string, () => { key: string; value: string }>;
}

export const createTamboProviderConfig = (
  overrides: Partial<TamboProviderConfig> = {},
): TamboProviderConfig => {
  return {
    apiKey: tamboConfig.apiKey,
    components: overrides.components || [],
    tools: overrides.tools || tamboTools,
    systemPrompt: overrides.systemPrompt || SYSTEM_PROMPT,
    userToken: overrides.userToken,
    contextHelpers: overrides.contextHelpers || {
      currentPath: () => ({
        key: "currentPath",
        value: typeof window !== "undefined" ? window.location.pathname : "/",
      }),
      timestamp: () => ({
        key: "timestamp",
        value: new Date().toISOString(),
      }),
    },
  };
};

// ============================================================================
// Validation
// ============================================================================

export const validateTamboConfig = (): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!tamboConfig.apiKey) {
    errors.push(
      "NEXT_PUBLIC_TAMBO_API_KEY environment variable is not set. " +
        "Please add it to your .env.local file.",
    );
  }

  if (!tamboConfig.model) {
    errors.push("Model is not specified in tamboConfig.");
  }

  if (!tamboConfig.systemPrompt) {
    errors.push("System prompt is not specified in tamboConfig.");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

// ============================================================================
// Export Default
// ============================================================================

export default tamboConfig;
