"use client";

import { useTamboThread, useTamboThreadInput } from "@tambo-ai/react";
import {
  Send,
  FolderPlus,
  Database,
  Rocket,
  Loader2,
  Sparkles,
  Bot,
  User,
  AlertCircle,
} from "lucide-react";
import { type KeyboardEvent, useEffect, useRef } from "react";
import Link from "next/link";
import { ExampleWorkflows } from "@/components/ExampleWorkflows";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";

// ============================================================================
// Types
// ============================================================================

interface QuickAction {
  label: string;
  icon: React.ReactNode;
  prompt: string;
}

// ============================================================================
// Constants
// ============================================================================

const QUICK_ACTIONS: QuickAction[] = [
  {
    label: "Create New Project",
    icon: <FolderPlus className="h-4 w-4" />,
    prompt:
      "Help me create a new project. What type of project would you like to build?",
  },
  {
    label: "Database Operations",
    icon: <Database className="h-4 w-4" />,
    prompt:
      "I need help with database operations. What database are you working with?",
  },
  {
    label: "Deploy Project",
    icon: <Rocket className="h-4 w-4" />,
    prompt:
      "Help me deploy my project. What platform would you like to deploy to?",
  },
];

// ============================================================================
// Animation Variants
// ============================================================================

const messageVariants = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, scale: 0.95 },
};

const containerVariants = {
  animate: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

// ============================================================================
// Helper Functions
// ============================================================================

// Check if text looks like raw JSON output (tool responses we want to hide)
function isRawJsonOutput(text: string): boolean {
  if (!text) return false;
  const trimmed = text.trim();

  // Check if it's a JSON object
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    try {
      const parsed = JSON.parse(trimmed);
      // Hide ALL raw API/tool responses (both success and error)
      if (typeof parsed.success === "boolean" || parsed.error || parsed.data) {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

// Extract friendly error message from JSON
function extractErrorMessage(text: string): string | null {
  if (!text) return null;

  // Try to find JSON in the text
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;

  try {
    const parsed = JSON.parse(jsonMatch[0]);
    if (parsed.success === false) {
      if (parsed.error) return parsed.error;
      if (parsed.data?.error) return parsed.data.error;
    }
  } catch {
    return null;
  }
  return null;
}

// Clean text content - remove JSON blocks but keep markdown for rendering
function cleanTextContent(text: string): string {
  if (!text) return "";

  let cleaned = text;

  // Remove JSON blocks (including multi-line)
  const jsonPattern = /\{[\s\S]*?"success"[\s\S]*?\}(?=\s|$)/g;
  cleaned = cleaned.replace(jsonPattern, "");

  // Also remove any remaining standalone JSON objects
  const standaloneJsonPattern = /^\s*\{[^{}]*\}\s*$/gm;
  cleaned = cleaned.replace(standaloneJsonPattern, "");

  // Clean up excessive whitespace and JSON fragments
  cleaned = cleaned
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .filter((line) => {
      // Filter out lines that look like JSON fragments
      if (line.startsWith("{") || line.startsWith("}")) return false;
      if (line.startsWith('"') && line.includes('":')) return false;
      return true;
    })
    .join("\n");

  return cleaned.trim();
}

// ============================================================================
// Loading Components
// ============================================================================

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex justify-start"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
          <Bot className="h-4 w-4 text-white" />
        </div>
        <div className="bg-slate-800/80 backdrop-blur-sm rounded-2xl rounded-tl-md px-4 py-3 flex items-center gap-3 shadow-lg border border-slate-700/50">
          <div className="flex items-center gap-1.5">
            <motion.div
              className="w-2 h-2 bg-blue-400 rounded-full"
              animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0 }}
            />
            <motion.div
              className="w-2 h-2 bg-blue-400 rounded-full"
              animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
            />
            <motion.div
              className="w-2 h-2 bg-blue-400 rounded-full"
              animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
            />
          </div>
          <span className="text-sm text-slate-400">Thinking...</span>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// Components
// ============================================================================

function Sidebar({
  onQuickAction,
}: {
  onQuickAction: (prompt: string) => void;
}) {
  return (
    <aside className="w-72 bg-gradient-to-b from-slate-900 to-slate-950 border-r border-slate-800/50 flex flex-col">
      {/* Logo */}
      <motion.div
        className="p-6 border-b border-slate-800/50"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <motion.span
            className="text-3xl"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            ⚡
          </motion.span>
          <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            DevOracle
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-2 ml-11">
          AI Development Assistant
        </p>
      </motion.div>

      {/* Quick Actions */}
      <div className="p-4 flex-1">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">
          Quick Actions
        </p>
        <div className="space-y-2">
          {QUICK_ACTIONS.map((action, index) => (
            <motion.button
              key={action.label}
              onClick={() => onQuickAction(action.prompt)}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-300 
                         hover:bg-slate-800/70 hover:text-white rounded-xl transition-all duration-200
                         text-left group border border-transparent hover:border-slate-700/50"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1, duration: 0.4 }}
              whileHover={{ x: 4 }}
            >
              <span className="text-slate-500 group-hover:text-blue-400 transition-colors p-2 rounded-lg bg-slate-800/50 group-hover:bg-blue-500/20">
                {action.icon}
              </span>
              {action.label}
            </motion.button>
          ))}
        </div>

        {/* View Demos Link */}
        <div className="mt-8 pt-6 border-t border-slate-800/50">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">
            Explore
          </p>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
          >
            <Link
              href="/demos"
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-300 
                         hover:bg-slate-800/70 hover:text-white rounded-xl transition-all duration-200
                         text-left group border border-transparent hover:border-slate-700/50"
            >
              <span className="text-slate-500 group-hover:text-purple-400 transition-colors p-2 rounded-lg bg-slate-800/50 group-hover:bg-purple-500/20">
                <Sparkles className="h-4 w-4" />
              </span>
              View Demos
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800/50">
        <p className="text-xs text-slate-500 text-center flex items-center justify-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          Powered by Tambo AI
        </p>
      </div>
    </aside>
  );
}

function MessageList({
  messages,
  onSelectWorkflow,
  isPending,
}: {
  messages: Array<{
    id: string;
    role: string;
    content: unknown;
    renderedComponent?: React.ReactNode;
  }>;
  onSelectWorkflow: (prompt: string) => void;
  isPending: boolean;
}) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isPending]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-slate-950 to-slate-900">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center max-w-md mb-10"
        >
          <motion.div
            className="text-7xl mb-6"
            animate={{
              scale: [1, 1.05, 1],
              rotate: [0, 2, -2, 0],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            ⚡
          </motion.div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent mb-3">
            Welcome to DevOracle
          </h2>
          <p className="text-slate-400 text-lg">
            Your AI-powered development assistant. Describe what you want to
            build, and I&apos;ll help you create it.
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
        >
          <ExampleWorkflows onSelectWorkflow={onSelectWorkflow} />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-slate-950 to-slate-900">
      <motion.div
        variants={containerVariants}
        initial="initial"
        animate="animate"
        className="space-y-6 max-w-4xl mx-auto"
      >
        <AnimatePresence mode="popLayout">
          {messages.map((message, index) => {
            const isUser = message.role === "user";

            // Extract text content from message
            let rawTextContent = Array.isArray(message.content)
              ? message.content
                  .filter(
                    (part): part is { type: "text"; text: string } =>
                      typeof part === "object" &&
                      part !== null &&
                      "type" in part &&
                      part.type === "text",
                  )
                  .map((part) => part.text)
                  .join("")
              : typeof message.content === "string"
                ? message.content
                : "";

            // Clean the text content - remove raw JSON output
            const textContent = cleanTextContent(rawTextContent);

            // Check if there's an error in the raw content
            const errorMessage = extractErrorMessage(rawTextContent);

            // Skip rendering if there's no content after cleaning and no component
            const hasContent =
              textContent.length > 0 ||
              message.renderedComponent ||
              errorMessage;
            if (!hasContent && !isUser) {
              return null; // Don't render empty assistant messages
            }

            return (
              <motion.div
                key={message.id}
                variants={messageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.4, ease: "easeOut" }}
                layout
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`flex items-start gap-3 max-w-[85%] ${isUser ? "flex-row-reverse" : ""}`}
                >
                  {/* Avatar */}
                  <motion.div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shadow-lg shrink-0 ${
                      isUser
                        ? "bg-linear-to-br from-blue-500 to-blue-600"
                        : "bg-linear-to-br from-purple-500 to-blue-600"
                    }`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                  >
                    {isUser ? (
                      <User className="h-4 w-4 text-white" />
                    ) : (
                      <Bot className="h-4 w-4 text-white" />
                    )}
                  </motion.div>

                  {/* Message Bubble */}
                  <div
                    className={`rounded-2xl px-4 py-3 shadow-lg backdrop-blur-sm ${
                      isUser
                        ? "bg-blue-600 text-white rounded-tr-md"
                        : "bg-slate-800/80 text-slate-100 rounded-tl-md border border-slate-700/50"
                    }`}
                  >
                    {textContent && (
                      <div className="text-sm leading-relaxed prose prose-invert prose-sm max-w-none prose-p:my-1 prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-700 prose-code:text-blue-300 prose-code:bg-slate-900/50 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none">
                        <ReactMarkdown>{textContent}</ReactMarkdown>
                      </div>
                    )}

                    {/* Show friendly error message if there was an error */}
                    {errorMessage && !isUser && !textContent && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 bg-amber-900/30 border border-amber-700/50 rounded-lg"
                      >
                        <div className="flex items-start gap-2">
                          <AlertCircle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-medium text-amber-300 mb-1">
                              Action Required
                            </p>
                            <p className="text-xs text-amber-200/80">
                              {errorMessage}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {message.renderedComponent && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15, duration: 0.4 }}
                        className="mt-4"
                      >
                        {message.renderedComponent}
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Typing Indicator */}
        <AnimatePresence>{isPending && <TypingIndicator />}</AnimatePresence>
      </motion.div>

      {/* Scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  );
}

function ChatInput({
  value,
  onChange,
  onSubmit,
  isPending,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isPending: boolean;
}) {
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isPending) {
        onSubmit();
      }
    }
  };

  return (
    <div className="border-t border-slate-800/50 p-4 bg-slate-950/80 backdrop-blur-lg">
      <div className="max-w-4xl mx-auto">
        <motion.div
          className="relative flex items-end gap-3 bg-slate-800/60 backdrop-blur-sm rounded-2xl p-2 border border-slate-700/50 shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask DevOracle anything... (e.g., 'Show me the project structure')"
            disabled={isPending}
            rows={1}
            className="flex-1 bg-transparent text-white placeholder-slate-400 
                       resize-none outline-none px-4 py-3 text-sm
                       max-h-32 overflow-y-auto disabled:opacity-50
                       focus:ring-0 transition-all duration-200"
            style={{ minHeight: "44px" }}
          />
          <motion.button
            onClick={onSubmit}
            disabled={!value.trim() || isPending}
            className="flex-shrink-0 bg-gradient-to-r from-blue-600 to-blue-500 
                       hover:from-blue-500 hover:to-blue-400 
                       disabled:from-slate-700 disabled:to-slate-700
                       disabled:cursor-not-allowed text-white p-3 rounded-xl 
                       transition-all duration-200 shadow-lg disabled:shadow-none"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isPending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </motion.button>
        </motion.div>
        <p className="text-xs text-slate-500 mt-2 text-center">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// Main Page Component
// ============================================================================

export default function DevOraclePage() {
  // Tambo hooks
  const { thread } = useTamboThread();
  const { value, setValue, submit, isPending, error } = useTamboThreadInput();

  // Log any errors
  useEffect(() => {
    if (error) {
      console.error("[DevOracle] Tambo Error:", error);
    }
  }, [error]);

  // Handle quick action click
  const handleQuickAction = (prompt: string) => {
    setValue(prompt);
  };

  // Handle message submit with error handling
  const handleSubmit = async () => {
    if (value.trim() && !isPending) {
      try {
        await submit();
      } catch (err) {
        console.error("[DevOracle] Submit error:", err);
      }
    }
  };

  return (
    <div className="h-screen flex bg-slate-950">
      {/* Sidebar */}
      <Sidebar onQuickAction={handleQuickAction} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Error Banner */}
        {error && (
          <div className="bg-red-900/50 border-b border-red-800 px-4 py-3 text-red-200 text-sm">
            <strong>Error:</strong> {error.message || String(error)}
          </div>
        )}

        {/* Messages Area */}
        <MessageList
          messages={thread?.messages ?? []}
          onSelectWorkflow={handleQuickAction}
          isPending={isPending}
        />

        {/* Input Area */}
        <ChatInput
          value={value}
          onChange={setValue}
          onSubmit={handleSubmit}
          isPending={isPending}
        />
      </main>
    </div>
  );
}
