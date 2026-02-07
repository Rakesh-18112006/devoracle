"use client";

import { Terminal, CheckCircle, XCircle } from "lucide-react";

// ============================================================================
// Types
// ============================================================================

export interface TerminalLine {
  type: "command" | "output" | "error";
  text: string;
}

export interface TerminalOutputProps {
  lines?: TerminalLine[];
  title?: string;
  command?: string;
  // Handle tool output format
  data?: {
    stdout?: string;
    stderr?: string;
    output?: string;
    exitCode?: number;
    success?: boolean;
    command?: string;
  };
  stdout?: string;
  stderr?: string;
  output?: string;
  success?: boolean;
  exitCode?: number;
}

// ============================================================================
// Line Styles
// ============================================================================

const LINE_STYLES: Record<TerminalLine["type"], string> = {
  command: "text-green-400",
  output: "text-slate-300",
  error: "text-red-400",
};

// ============================================================================
// TerminalLine Component
// ============================================================================

function TerminalLineItem({ line }: { line: TerminalLine }) {
  const styleClass = LINE_STYLES[line.type];

  return (
    <div className={`${styleClass} whitespace-pre-wrap break-all`}>
      {line.type === "command" && (
        <span className="text-green-500 select-none">$ </span>
      )}
      {line.type === "error" && (
        <span className="text-red-500 select-none">✗ </span>
      )}
      <span>{line.text}</span>
    </div>
  );
}

// ============================================================================
// TerminalOutput Component
// ============================================================================

export function TerminalOutput(props: TerminalOutputProps) {
  console.log("[TerminalOutput] Props received:", props);

  const title =
    props.title || props.command || props.data?.command || "Terminal";

  // Build lines from various input formats
  let lines: TerminalLine[] = [];
  let isSuccess = props.success ?? props.data?.success ?? true;
  const exitCode = props.exitCode ?? props.data?.exitCode;

  if (props.lines && Array.isArray(props.lines)) {
    // Use provided lines array - handle various type formats
    lines = props.lines.map((line) => {
      const lineType = String(line.type || "output");
      let mappedType: TerminalLine["type"] = "output";

      if (lineType === "stderr" || lineType === "error") {
        mappedType = "error";
      } else if (lineType === "command") {
        mappedType = "command";
      }

      return {
        type: mappedType,
        text: line.text || "",
      };
    });
  } else {
    // Handle tool output format - try multiple sources
    const stdout =
      props.data?.stdout || props.stdout || props.data?.output || props.output;
    const stderr = props.data?.stderr || props.stderr;
    const cmd = props.command || props.data?.command;

    if (cmd) {
      lines.push({ type: "command", text: cmd });
    }

    if (stdout) {
      // Split multi-line output into separate lines
      const outputLines = stdout.split("\n").filter((l) => l.trim());
      outputLines.forEach((line) => {
        lines.push({ type: "output", text: line });
      });
    }

    if (stderr) {
      isSuccess = false;
      const errorLines = stderr.split("\n").filter((l) => l.trim());
      errorLines.forEach((line) => {
        lines.push({ type: "error", text: line });
      });
    }
  }

  return (
    <div className="border border-slate-700 rounded-lg overflow-hidden shadow-xl">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 border-b border-slate-700">
        {/* macOS-style buttons */}
        <div className="flex items-center gap-1.5 mr-3">
          <div className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-400 transition-colors" />
          <div className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-400 transition-colors" />
          <div className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-400 transition-colors" />
        </div>

        <Terminal className="h-4 w-4 text-slate-400" />
        <span className="text-sm font-medium text-slate-200 flex-1">
          {title}
        </span>

        {/* Status indicator */}
        {exitCode !== undefined && (
          <div
            className={`flex items-center gap-1.5 text-xs ${isSuccess ? "text-green-400" : "text-red-400"}`}
          >
            {isSuccess ? (
              <CheckCircle className="h-3.5 w-3.5" />
            ) : (
              <XCircle className="h-3.5 w-3.5" />
            )}
            <span>exit: {exitCode}</span>
          </div>
        )}
      </div>

      {/* Terminal Content */}
      <div className="bg-black p-4 font-mono text-sm max-h-80 overflow-y-auto">
        {lines.length > 0 ? (
          <div className="space-y-0.5">
            {lines.map((line, index) => (
              <TerminalLineItem key={index} line={line} />
            ))}
          </div>
        ) : (
          <div className="text-slate-500 italic">No output</div>
        )}

        {/* Blinking cursor */}
        <div className="mt-3 flex items-center">
          <span className="text-green-500">$ </span>
          <span className="w-2 h-4 bg-green-400 animate-pulse ml-1" />
        </div>
      </div>
    </div>
  );
}

export default TerminalOutput;
