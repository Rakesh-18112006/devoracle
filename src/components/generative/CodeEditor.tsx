"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import {
  Copy,
  Check,
  FileCode,
  Edit3,
  Save,
  X,
  Download,
  Loader2,
} from "lucide-react";

// ============================================================================
// Types
// ============================================================================

export interface CodeEditorProps {
  code?: string;
  language?: string;
  filename?: string;
  filepath?: string; // Path to fetch file from
  editable?: boolean;
  onSave?: (code: string) => void;
  // Handle tool output format
  data?: {
    content?: string;
    success?: boolean;
  };
  content?: string;
  success?: boolean;
}

// ============================================================================
// Language Display Names & Extensions
// ============================================================================

const LANGUAGE_DISPLAY_NAMES: Record<string, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
  jsx: "JSX",
  tsx: "TSX",
  css: "CSS",
  html: "HTML",
  json: "JSON",
  bash: "Bash",
  shell: "Shell",
  sql: "SQL",
  markdown: "Markdown",
  yaml: "YAML",
  go: "Go",
  rust: "Rust",
  java: "Java",
  cpp: "C++",
  c: "C",
  text: "Plain Text",
};

// Detect language from filename
function detectLanguage(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  const langMap: Record<string, string> = {
    js: "javascript",
    jsx: "jsx",
    ts: "typescript",
    tsx: "tsx",
    py: "python",
    css: "css",
    scss: "scss",
    html: "html",
    htm: "html",
    json: "json",
    md: "markdown",
    yaml: "yaml",
    yml: "yaml",
    sh: "bash",
    bash: "bash",
    sql: "sql",
    go: "go",
    rs: "rust",
    java: "java",
    cpp: "cpp",
    c: "c",
    h: "c",
  };
  return langMap[ext || ""] || "text";
}

// ============================================================================
// CodeEditor Component
// ============================================================================

// Extract code from various prop formats
function extractCode(props: Record<string, unknown>): string {
  // Direct code prop
  if (typeof props.code === "string" && props.code) {
    console.log("[CodeEditor] Found code at props.code");
    return props.code;
  }

  // Direct content prop
  if (typeof props.content === "string" && props.content) {
    console.log("[CodeEditor] Found code at props.content");
    return props.content;
  }

  // Nested in data.content
  if (props.data && typeof props.data === "object") {
    const data = props.data as Record<string, unknown>;
    if (typeof data.content === "string" && data.content) {
      console.log("[CodeEditor] Found code at props.data.content");
      return data.content;
    }
    // Double nested data.data.content
    if (data.data && typeof data.data === "object") {
      const nested = data.data as Record<string, unknown>;
      if (typeof nested.content === "string" && nested.content) {
        console.log("[CodeEditor] Found code at props.data.data.content");
        return nested.content;
      }
    }
  }

  // Try to find any string that looks like code
  for (const key of Object.keys(props)) {
    const val = props[key];
    if (
      typeof val === "string" &&
      val.length > 10 &&
      !["filename", "language", "title"].includes(key)
    ) {
      console.log(`[CodeEditor] Found code at props.${key}`);
      return val;
    }
  }

  return "";
}

export function CodeEditor(props: Record<string, unknown>) {
  // DETAILED DEBUG
  console.log("=".repeat(60));
  console.log("[CodeEditor] COMPONENT RENDERED");
  console.log("[CodeEditor] props type:", typeof props);
  console.log("[CodeEditor] props keys:", props ? Object.keys(props) : "N/A");
  console.log("[CodeEditor] Full props:", JSON.stringify(props, null, 2));
  console.log("=".repeat(60));

  // Extract values
  const initialCode = extractCode(props);
  const filepath = (props.filepath as string) || (props.path as string) || "";
  const filename =
    (props.filename as string) || filepath.split("/").pop() || "untitled.txt";
  const detectedLang = (props.language as string) || detectLanguage(filename);

  const [code, setCode] = useState(initialCode);
  const [isEditing, setIsEditing] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [_hasFetched, setHasFetched] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Store initial values to prevent re-fetching
  const [initialFilepath] = useState(() => filepath);
  const [initialCodeValue] = useState(() => initialCode);

  console.log("[CodeEditor] Extracted code length:", initialCode.length);
  console.log("[CodeEditor] filename:", filename);
  console.log("[CodeEditor] filepath:", filepath);
  console.log("[CodeEditor] language:", detectedLang);

  // Auto-fetch ONLY on mount if no code and we have a filepath
  useEffect(() => {
    if (!initialCodeValue && initialFilepath) {
      console.log(
        "[CodeEditor] No code from props, auto-fetching:",
        initialFilepath,
      );
      setIsLoading(true);
      fetch("/api/mcp/filesystem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "read", filepath: initialFilepath }),
      })
        .then((res) => res.json())
        .then((result) => {
          let content = "";
          if (result?.data?.content) content = result.data.content;
          else if (result?.content) content = result.content;
          if (content) setCode(content);
          setHasFetched(true);
        })
        .catch((err) => setError(err.message))
        .finally(() => setIsLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchFile = async (path: string) => {
    if (isLoading) return; // Prevent double fetch
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/mcp/filesystem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "read", filepath: path }),
      });

      const result = await response.json();
      console.log("[CodeEditor] Fetch result:", result);

      // Extract content from response
      let content = "";
      if (result?.data?.content) {
        content = result.data.content;
      } else if (result?.content) {
        content = result.content;
      } else if (typeof result === "string") {
        content = result;
      }

      if (content) {
        console.log("[CodeEditor] Fetched content length:", content.length);
        setCode(content);
      } else {
        setError("No content received");
      }
      setHasFetched(true);
    } catch (err) {
      console.error("[CodeEditor] Fetch error:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch file");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code:", err);
    }
  }, [code]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [code, filename]);

  const handleEdit = () => {
    setIsEditing(true);
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 100);
  };

  const handleSave = () => {
    setIsEditing(false);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
    if (props.onSave && typeof props.onSave === "function") {
      (props.onSave as (code: string) => void)(code);
    }
  };

  const handleCancel = () => {
    setCode(initialCode);
    setIsEditing(false);
  };

  const displayLanguage =
    LANGUAGE_DISPLAY_NAMES[detectedLang.toLowerCase()] ||
    detectedLang.toUpperCase();

  // Count lines for line numbers in edit mode
  const lineCount = code.split("\n").length;

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
      {/* macOS-style Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-3">
          {/* macOS buttons */}
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-400 transition-colors cursor-pointer" />
            <div className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-400 transition-colors cursor-pointer" />
            <div className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-400 transition-colors cursor-pointer" />
          </div>

          <div className="flex items-center gap-2 ml-2">
            <FileCode className="h-4 w-4 text-blue-400" />
            <span className="text-sm font-medium text-slate-200 truncate max-w-[200px]">
              {filename}
            </span>
            <span className="text-xs px-2 py-0.5 bg-slate-700 text-slate-400 rounded">
              {displayLanguage}
            </span>
            {isEditing && (
              <span className="text-xs px-2 py-0.5 bg-blue-600 text-white rounded animate-pulse">
                Editing
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium
                           text-green-400 hover:text-white hover:bg-green-600
                           rounded transition-colors duration-150"
                title="Save changes"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save</span>
              </button>
              <button
                onClick={handleCancel}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium
                           text-red-400 hover:text-white hover:bg-red-600
                           rounded transition-colors duration-150"
                title="Cancel editing"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleEdit}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium
                           text-slate-400 hover:text-white hover:bg-slate-700
                           rounded transition-colors duration-150"
                title="Edit code"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium
                           text-slate-400 hover:text-white hover:bg-slate-700
                           rounded transition-colors duration-150"
                title={isCopied ? "Copied!" : "Copy code"}
              >
                {isCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-green-400" />
                    <span className="text-green-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium
                           text-slate-400 hover:text-white hover:bg-slate-700
                           rounded transition-colors duration-150"
                title="Download file"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Code Block */}
      <div className="relative">
        {isEditing ? (
          /* Editable textarea with line numbers */
          <div className="flex bg-slate-950">
            {/* Line numbers */}
            <div className="py-4 px-2 text-right select-none border-r border-slate-800 bg-slate-900/50">
              {Array.from({ length: lineCount }, (_, i) => (
                <div
                  key={i}
                  className="text-xs text-slate-600 leading-6 font-mono"
                >
                  {i + 1}
                </div>
              ))}
            </div>
            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="flex-1 p-4 bg-transparent text-slate-200 font-mono text-sm leading-6 
                         resize-none outline-none min-h-[200px] max-h-[500px]"
              style={{ tabSize: 2 }}
              spellCheck={false}
            />
          </div>
        ) : code ? (
          /* Syntax highlighted view */
          <div className="overflow-x-auto">
            <SyntaxHighlighter
              language={detectedLang}
              style={vscDarkPlus}
              customStyle={{
                margin: 0,
                padding: "16px",
                background: "transparent",
                fontSize: "13px",
                lineHeight: "1.6",
              }}
              showLineNumbers
              lineNumberStyle={{
                minWidth: "3em",
                paddingRight: "1em",
                color: "#4a5568",
                userSelect: "none",
              }}
              wrapLines
              wrapLongLines={false}
            >
              {code}
            </SyntaxHighlighter>
          </div>
        ) : isLoading ? (
          /* Loading state */
          <div className="p-8 text-center">
            <Loader2 className="h-8 w-8 text-blue-400 mx-auto mb-2 animate-spin" />
            <p className="text-slate-400 text-sm">Loading file content...</p>
          </div>
        ) : error ? (
          /* Error state */
          <div className="p-4 text-center">
            <p className="text-red-400 text-sm mb-2">{error}</p>
            {filepath && (
              <button
                onClick={() => fetchFile(filepath)}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs rounded-md transition-colors"
              >
                Retry
              </button>
            )}
          </div>
        ) : (
          /* Empty state */
          <div className="p-4 text-center">
            <FileCode className="h-8 w-8 text-slate-600 mx-auto mb-2" />
            <p className="text-slate-400 text-sm mb-2">No code to display</p>
            {filepath && (
              <button
                onClick={() => fetchFile(filepath)}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs rounded-md transition-colors"
              >
                Load File
              </button>
            )}
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-slate-800/50 border-t border-slate-700 text-xs text-slate-500">
        <span>{lineCount} lines</span>
        <span>{code.length} characters</span>
        {isSaved && <span className="text-green-400">✓ Saved</span>}
      </div>
    </div>
  );
}

export default CodeEditor;
