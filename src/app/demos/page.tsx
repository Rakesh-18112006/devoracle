"use client";

import { useState } from "react";
import {
  Folder,
  Database,
  Code,
  GitBranch,
  Sparkles,
  Package,
  Copy,
  Check,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

// ============================================================================
// Types
// ============================================================================

interface Demo {
  id: string;
  title: string;
  description: string;
  prompt: string;
  icon: React.ReactNode;
  gradient: string;
}

// ============================================================================
// Demo Data
// ============================================================================

const demos: Demo[] = [
  {
    id: "nextjs-project",
    title: "Create Next.js Project",
    description: "Scaffold a new Next.js app with TypeScript and Tailwind",
    prompt:
      "Create a new Next.js project called my-app with TypeScript, Tailwind CSS, and ESLint",
    icon: <Folder className="h-8 w-8" />,
    gradient: "from-blue-500/20 to-cyan-500/20",
  },
  {
    id: "database-setup",
    title: "Database Setup",
    description: "Design and create database schema",
    prompt:
      "Create a PostgreSQL database with three tables: users (id, email, name, created_at), posts (id, user_id, title, content, created_at), and comments (id, post_id, user_id, text, created_at)",
    icon: <Database className="h-8 w-8" />,
    gradient: "from-purple-500/20 to-pink-500/20",
  },
  {
    id: "api-development",
    title: "API Development",
    description: "Build REST API endpoints",
    prompt:
      "Create REST API endpoints for user CRUD operations with authentication middleware",
    icon: <Code className="h-8 w-8" />,
    gradient: "from-green-500/20 to-emerald-500/20",
  },
  {
    id: "git-operations",
    title: "Git Operations",
    description: "Git workflow automation",
    prompt:
      "Initialize git repository, create a development branch, show me the commit history",
    icon: <GitBranch className="h-8 w-8" />,
    gradient: "from-orange-500/20 to-amber-500/20",
  },
  {
    id: "code-refactoring",
    title: "Code Refactoring",
    description: "Refactor code into modules",
    prompt:
      "Analyze my utils.js file and refactor it into separate module files with proper organization",
    icon: <Sparkles className="h-8 w-8" />,
    gradient: "from-yellow-500/20 to-orange-500/20",
  },
  {
    id: "docker-deployment",
    title: "Docker Deployment",
    description: "Containerize and deploy",
    prompt:
      "Create a Dockerfile for this Next.js project and prepare it for production deployment",
    icon: <Package className="h-8 w-8" />,
    gradient: "from-indigo-500/20 to-violet-500/20",
  },
];

// ============================================================================
// Demo Card Component
// ============================================================================

interface DemoCardProps {
  demo: Demo;
  onCopy: (prompt: string) => void;
  copiedId: string | null;
}

function DemoCard({ demo, onCopy, copiedId }: DemoCardProps) {
  const isCopied = copiedId === demo.id;

  return (
    <button
      onClick={() => onCopy(demo.prompt)}
      className={`group relative flex flex-col items-start p-6 rounded-xl
                  bg-gradient-to-br ${demo.gradient}
                  border border-slate-800 hover:border-blue-500/50
                  transition-all duration-300 ease-out
                  hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-500/10
                  text-left w-full`}
    >
      {/* Icon */}
      <div
        className="flex items-center justify-center w-14 h-14 rounded-lg
                      bg-slate-800/50 text-blue-400 mb-4
                      group-hover:bg-slate-800 group-hover:text-blue-300
                      transition-colors duration-300"
      >
        {demo.icon}
      </div>

      {/* Content */}
      <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-blue-100 transition-colors">
        {demo.title}
      </h3>
      <p className="text-sm text-slate-400 mb-4 group-hover:text-slate-300 transition-colors">
        {demo.description}
      </p>

      {/* Prompt Preview */}
      <div
        className="w-full p-3 rounded-lg bg-slate-900/50 border border-slate-700/50
                      text-xs text-slate-500 font-mono line-clamp-2
                      group-hover:border-slate-600 transition-colors"
      >
        {demo.prompt}
      </div>

      {/* Copy Indicator */}
      <div
        className={`absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full
                      text-xs font-medium transition-all duration-300
                      ${
                        isCopied
                          ? "bg-green-500/20 text-green-400"
                          : "bg-slate-800/50 text-slate-500 opacity-0 group-hover:opacity-100"
                      }`}
      >
        {isCopied ? (
          <>
            <Check className="h-3 w-3" />
            Copied!
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" />
            Click to copy
          </>
        )}
      </div>
    </button>
  );
}

// ============================================================================
// Main Page Component
// ============================================================================

export default function DemosPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (prompt: string) => {
    const demo = demos.find((d) => d.prompt === prompt);
    if (!demo) return;

    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedId(demo.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Chat
            </Link>
          </div>
          <h1 className="text-lg font-semibold text-white">DevOracle Demos</h1>
          <div className="w-24" /> {/* Spacer for centering */}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Title Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            Demo{" "}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Showcase
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Explore what DevOracle can do. Click any card to copy the prompt,
            then paste it in the chat to see it in action.
          </p>
        </div>

        {/* Demo Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {demos.map((demo) => (
            <DemoCard
              key={demo.id}
              demo={demo}
              onCopy={handleCopy}
              copiedId={copiedId}
            />
          ))}
        </div>

        {/* Instructions */}
        <div className="mt-16 p-6 rounded-xl border border-slate-800 bg-slate-900/30">
          <h2 className="text-xl font-semibold text-white mb-4">
            How to use these demos
          </h2>
          <ol className="space-y-3 text-slate-400">
            <li className="flex items-start gap-3">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-sm font-medium shrink-0">
                1
              </span>
              <span>Click on any demo card above to copy its prompt</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-sm font-medium shrink-0">
                2
              </span>
              <span>
                Go back to the{" "}
                <Link href="/" className="text-blue-400 hover:underline">
                  main chat
                </Link>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-sm font-medium shrink-0">
                3
              </span>
              <span>
                Paste the prompt and press Enter to see DevOracle in action
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-sm font-medium shrink-0">
                4
              </span>
              <span>
                Watch as DevOracle uses tools and renders beautiful UI
                components
              </span>
            </li>
          </ol>
        </div>

        {/* Feature Highlights */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-lg border border-slate-800 bg-slate-900/20">
            <div className="text-blue-400 mb-3">🛠️</div>
            <h3 className="font-medium text-white mb-1">Real Tools</h3>
            <p className="text-sm text-slate-500">
              DevOracle executes actual commands and operations
            </p>
          </div>
          <div className="p-5 rounded-lg border border-slate-800 bg-slate-900/20">
            <div className="text-blue-400 mb-3">🎨</div>
            <h3 className="font-medium text-white mb-1">Visual Output</h3>
            <p className="text-sm text-slate-500">
              Results are rendered as interactive UI components
            </p>
          </div>
          <div className="p-5 rounded-lg border border-slate-800 bg-slate-900/20">
            <div className="text-blue-400 mb-3">⚡</div>
            <h3 className="font-medium text-white mb-1">Instant Feedback</h3>
            <p className="text-sm text-slate-500">
              See real-time progress as operations complete
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto px-6 py-8 text-center text-slate-500 text-sm">
          DevOracle - AI Development Assistant powered by Tambo
        </div>
      </footer>
    </div>
  );
}
