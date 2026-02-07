# ⚡ DevOracle

<div align="center">

```
██████╗ ███████╗██╗   ██╗ ██████╗ ██████╗  █████╗  ██████╗██╗     ███████╗
██╔══██╗██╔════╝██║   ██║██╔═══██╗██╔══██╗██╔══██╗██╔════╝██║     ██╔════╝
██║  ██║█████╗  ██║   ██║██║   ██║██████╔╝███████║██║     ██║     █████╗
██║  ██║██╔══╝  ╚██╗ ██╔╝██║   ██║██╔══██╗██╔══██║██║     ██║     ██╔══╝
██████╔╝███████╗ ╚████╔╝ ╚██████╔╝██║  ██║██║  ██║╚██████╗███████╗███████╗
╚═════╝ ╚══════╝  ╚═══╝   ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝╚══════╝╚══════╝
```

### 🚀 AI Development Environment Orchestrator powered by Tambo

[![Built with Tambo](https://img.shields.io/badge/Built%20with-Tambo-blueviolet?style=for-the-badge)](https://tambo.ai)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com)

</div>

---

<div align="center">
  <img src="./docs/demo.gif" alt="DevOracle Demo" width="800" />
  <p><em>DevOracle in action - AI-powered development with live tool execution and generative UI</em></p>
</div>

---

## 🎯 What is DevOracle?

**DevOracle** is an AI-powered development assistant that transforms natural language into executable development operations. Built on **Tambo's Generative UI framework**, it seamlessly combines conversational AI with real-time tool execution and beautiful, interactive visualizations.

> 💡 **The Problem**: Developers spend significant time context-switching between terminals, file explorers, databases, and documentation.
>
> 🎯 **Our Solution**: A unified AI interface that understands your intent and orchestrates the right tools, showing results through purpose-built UI components.

---

## ✨ Features

### 🎨 Generative UI Components

DevOracle renders intelligent, context-aware components based on AI decisions:

| Component          | Purpose                     | Example Use                    |
| ------------------ | --------------------------- | ------------------------------ |
| **FileTreeView**   | Visualize project structure | "Show me the folder structure" |
| **CodeEditor**     | Display & highlight code    | "Show me the main config file" |
| **TerminalOutput** | Render command results      | "Run npm install"              |
| **DatabaseSchema** | Visualize DB tables         | "Show database schema"         |
| **GitTimeline**    | Display commit history      | "Show recent commits"          |
| **APITester**      | Interactive API testing     | "Test the /api/users endpoint" |
| **ConfirmDialog**  | Safe destructive actions    | "Delete the temp files"        |

### 🔧 MCP Server Integrations

Full Model Context Protocol support for enterprise-grade tool orchestration:

| Server         | Capabilities                                          |
| -------------- | ----------------------------------------------------- |
| **FileSystem** | Create, read, update, delete files & directories      |
| **Git**        | Initialize, commit, branch, checkout, log, status     |
| **Database**   | Query, schema inspection, table creation (PostgreSQL) |
| **Docker**     | Container management, logs, image operations          |
| **HTTP**       | Full REST client with auth support                    |

### ⚡ Local Tool Execution

Real operations, not just suggestions:

- **Terminal Tool** - Execute shell commands with full output capture
- **Package Manager** - npm/yarn operations (install, update, list)
- **Code Formatter** - ESLint integration for code quality

### 🎯 Use Cases

| Scenario                | What DevOracle Does                         |
| ----------------------- | ------------------------------------------- |
| **Project Scaffolding** | Creates full project structure with configs |
| **Database Design**     | Designs schemas and creates tables          |
| **API Development**     | Generates endpoints and tests them          |
| **Git Workflow**        | Manages branches, commits, and history      |
| **Code Refactoring**    | Analyzes and reorganizes code               |
| **Deployment Prep**     | Creates Dockerfiles, validates configs      |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18.17 or later
- **npm** or **yarn**
- **Tambo API Key** ([Get one free](https://tambo.co/dashboard))

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/devoracle.git
cd devoracle

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
```

### Environment Variables

Create a `.env.local` file:

```env
# Required: Tambo API Key
NEXT_PUBLIC_TAMBO_API_KEY=your_tambo_api_key_here

# Optional: Database connection (for database features)
DATABASE_URL=postgresql://user:password@localhost:5432/devoracle

# Optional: Docker socket path
DOCKER_SOCKET=/var/run/docker.sock
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see DevOracle in action!

---

## 🏗️ Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         DevOracle Frontend                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                 │
│  │   Chat UI   │  │ Generative  │  │   Sidebar   │                 │
│  │ (Messages)  │  │ Components  │  │(Quick Acts) │                 │
│  └──────┬──────┘  └──────┬──────┘  └─────────────┘                 │
│         │                │                                          │
│         └────────┬───────┘                                          │
│                  ▼                                                  │
│         ┌────────────────┐                                          │
│         │ TamboProvider  │ ◄── Components + Tools Registry          │
│         └────────┬───────┘                                          │
└──────────────────┼──────────────────────────────────────────────────┘
                   │
                   ▼ Tambo AI Cloud
┌──────────────────────────────────────────────────────────────────────┐
│                         Tambo AI Service                             │
│         (LLM Orchestration + Tool Calling + UI Selection)           │
└──────────────────────────────────────────────────────────────────────┘
                   │
                   ▼ Tool Execution
┌──────────────────────────────────────────────────────────────────────┐
│                      API Routes (Next.js)                            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│  │FileSystem│ │   Git    │ │ Database │ │  Docker  │ │   HTTP   │   │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘   │
│       │            │            │            │            │         │
│       ▼            ▼            ▼            ▼            ▼         │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                    MCP Server Layer                          │   │
│  │   (FileSystemMCP, GitMCP, DatabaseMCP, DockerMCP, HttpMCP)  │   │
│  └──────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────┘
```

### Component Flow

1. **User Input** → User types natural language request
2. **Tambo Processing** → AI analyzes intent, selects tools & components
3. **Tool Execution** → API routes call MCP servers for real operations
4. **Result Rendering** → Generative UI components visualize results
5. **Conversation Context** → Full history maintained for follow-up requests

### MCP Integration Pattern

```typescript
// Tool Definition (registered with Tambo)
export const filesystemListTool: TamboTool = {
  name: "filesystem_list",
  description: "List files and directories",
  tool: async (params) => fetch('/api/mcp/filesystem', { ... }),
  inputSchema: z.object({ dirpath: z.string() }),
};

// Tambo automatically:
// 1. Decides when to use this tool
// 2. Extracts parameters from natural language
// 3. Executes and captures results
// 4. Renders appropriate UI component
```

---

## 🎯 Tambo Features Used

### ✅ Core Tambo SDK Features

| Feature                 | Usage                            | Why It Matters                          |
| ----------------------- | -------------------------------- | --------------------------------------- |
| **TamboProvider**       | Root context for all AI features | Single source of truth for config       |
| **useTamboThread**      | Manages conversation state       | Automatic history, context preservation |
| **useTamboThreadInput** | Handles user input & submission  | Built-in pending states, validation     |
| **TamboComponent**      | Generative UI registration       | AI-selected component rendering         |
| **TamboTool**           | Local tool execution             | Real operations from natural language   |
| **propsSchema (Zod)**   | Type-safe component props        | AI generates valid props automatically  |
| **inputSchema**         | Tool parameter validation        | Prevents invalid tool calls             |

### ✅ Advanced Patterns

- **Dynamic Component Selection** - AI chooses which component to render
- **Tool → Component Flow** - Tools execute, then visualize with components
- **Context Preservation** - Follow-up questions maintain context
- **Error Handling** - Graceful degradation with user feedback

---

## 💬 Example Commands

Try these prompts to explore DevOracle's capabilities:

### 📁 File Operations

```
"Show me the project structure"
"Create a new file called utils/helpers.ts with a formatDate function"
"Read the package.json file"
```

### 🔀 Git Operations

```
"Show me the last 10 commits"
"Initialize a new git repository"
"Create a feature branch called feature/auth"
```

### 🗄️ Database Operations

```
"Show me the database schema"
"Create a users table with id, email, and name columns"
```

### 💻 Terminal Operations

```
"Run npm install axios"
"Check which node version is installed"
"List all running processes"
```

### 🌐 API Testing

```
"Test a GET request to https://api.github.com"
"Make a POST request to /api/users with sample data"
```

---

## 🛠️ Tech Stack

| Category                | Technology               | Version |
| ----------------------- | ------------------------ | ------- |
| **Framework**           | Next.js (App Router)     | 15.1.6  |
| **UI Library**          | React                    | 19.0.0  |
| **Language**            | TypeScript               | 5.7.3   |
| **Styling**             | Tailwind CSS             | 4.x     |
| **AI Platform**         | Tambo AI                 | Latest  |
| **Animations**          | Framer Motion            | 12.x    |
| **Icons**               | Lucide React             | Latest  |
| **Syntax Highlighting** | react-syntax-highlighter | Latest  |
| **Git Operations**      | simple-git               | Latest  |
| **Database**            | pg (PostgreSQL)          | Latest  |
| **Docker**              | dockerode                | Latest  |
| **HTTP Client**         | axios                    | Latest  |
| **Schema Validation**   | Zod                      | Latest  |
| **Dialog Components**   | Radix UI                 | Latest  |

---

## 🎬 Demo Video

> 📹 **[Watch the full demo on YouTube](#)** _(Link coming soon)_

### Screenshots

<details>
<summary>📸 Click to view screenshots</summary>

#### Welcome Screen

![Welcome Screen](./docs/screenshots/welcome.png)

#### File Operations

![File Operations](./docs/screenshots/file-ops.png)

#### Git Timeline

![Git Timeline](./docs/screenshots/git-timeline.png)

#### Database Schema

![Database Schema](./docs/screenshots/db-schema.png)

#### Terminal Output

![Terminal Output](./docs/screenshots/terminal.png)

</details>

---

## 🏆 Hackathon Judging Alignment

### Creativity & Innovation

- **Novel Approach**: First-of-its-kind development environment that renders context-aware UI components based on AI decisions
- **MCP Integration**: Full Model Context Protocol implementation for extensible tool orchestration

### Technical Implementation

- **7 Generative Components** with Zod-validated props
- **5 MCP Servers** for real tool execution
- **8 Tambo Tools** registered for AI orchestration
- **Type-safe** end-to-end with TypeScript

### Tambo SDK Usage

- Uses **ALL core Tambo features**: Provider, Thread, Components, Tools
- Demonstrates **advanced patterns**: Tool→Component flow, dynamic selection
- Production-ready **error handling** and **loading states**

### User Experience

- **Beautiful dark theme** with glassmorphism effects
- **Smooth animations** powered by Framer Motion
- **Responsive design** works on all screen sizes
- **Intuitive quick actions** for common workflows

### Completeness

- **Fully functional** - all features work end-to-end
- **Demo page** with pre-built example prompts
- **Comprehensive documentation**

---

## 🚀 Future Enhancements

### v2.0 Roadmap

- [ ] **Multi-file Editor** - Edit multiple files with tabs
- [ ] **Project Templates** - One-click project scaffolding
- [ ] **Deployment Integration** - Vercel/Netlify deployment
- [ ] **Collaborative Mode** - Real-time pair programming
- [ ] **Voice Commands** - Speak your development intent
- [ ] **Plugin System** - Community-contributed MCP servers
- [ ] **VS Code Extension** - Use DevOracle inside your IDE

### Potential Integrations

- GitHub/GitLab direct integration
- Jira/Linear task management
- Figma design sync
- AWS/GCP cloud services

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

```bash
# Fork the repository
# Create your feature branch
git checkout -b feature/amazing-feature

# Commit your changes
git commit -m 'Add amazing feature'

# Push to the branch
git push origin feature/amazing-feature

# Open a Pull Request
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **[Tambo AI](https://tambo.ai)** - For the incredible Generative UI platform
- **[Vercel](https://vercel.com)** - For Next.js and deployment infrastructure
- **[Lucide](https://lucide.dev)** - For beautiful icons
- **[Radix UI](https://radix-ui.com)** - For accessible components

---

<div align="center">

**Built with ❤️ for the Tambo Hackathon 2026**

[🌐 Live Demo](#) • [📹 Video](#) • [🐛 Report Bug](issues) • [✨ Request Feature](issues)

</div>
