"use client";

import { GitBranch, GitCommit } from "lucide-react";

// ============================================================================
// Types
// ============================================================================

export interface Commit {
  hash?: string;
  message?: string;
  author?: string;
  date?: string;
  branch?: string;
}

export interface GitTimelineProps {
  commits?: Commit[];
  title?: string;
  // Handle tool output format
  data?: {
    commits?: Commit[];
    success?: boolean;
  };
  success?: boolean;
}

// ============================================================================
// CommitNode Component
// ============================================================================

function CommitNode({ commit, isLast }: { commit: Commit; isLast: boolean }) {
  // Format hash to short version (first 7 characters)
  const shortHash = (commit.hash || "").slice(0, 7);

  return (
    <div className="flex gap-4">
      {/* Timeline Node */}
      <div className="flex flex-col items-center">
        {/* Commit Circle */}
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 ring-4 ring-slate-900">
          <GitCommit className="h-4 w-4 text-white" />
        </div>

        {/* Connecting Line */}
        {!isLast && <div className="w-0.5 flex-1 min-h-[24px] bg-slate-700" />}
      </div>

      {/* Commit Content */}
      <div className="flex-1 pb-6">
        {/* Commit Message */}
        <p className="text-sm font-semibold text-white leading-relaxed">
          {commit.message || "No message"}
        </p>

        {/* Author and Date */}
        <p className="text-xs text-slate-400 mt-1">
          <span className="font-medium">{commit.author || "Unknown"}</span>
          <span className="mx-2">•</span>
          <span>{commit.date || ""}</span>
        </p>

        {/* Hash and Branch */}
        <div className="flex items-center gap-2 mt-2">
          <code className="text-xs font-mono text-slate-500 bg-slate-800 px-2 py-0.5 rounded">
            {shortHash || "???????"}
          </code>
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <GitBranch className="h-3 w-3" />
            {commit.branch || "main"}
          </span>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// GitTimeline Component
// ============================================================================

export function GitTimeline(props: GitTimelineProps) {
  const { title = "Git History" } = props;

  // Extract commits from various input formats
  let commits: Commit[] = [];
  if (props.commits && Array.isArray(props.commits)) {
    commits = props.commits;
  } else if (props.data?.commits && Array.isArray(props.data.commits)) {
    commits = props.data.commits;
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 bg-slate-900/50">
        <GitBranch className="h-4 w-4 text-orange-400" />
        <span className="text-sm font-medium text-slate-200">{title}</span>
        <span className="text-xs text-slate-500 ml-auto">
          {commits.length} {commits.length === 1 ? "commit" : "commits"}
        </span>
      </div>

      {/* Timeline */}
      <div className="p-4">
        {commits.length > 0 ? (
          <div className="flex flex-col gap-0">
            {commits.map((commit, index) => (
              <CommitNode
                key={commit.hash}
                commit={commit}
                isLast={index === commits.length - 1}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500 text-sm">
            No commits to display
          </div>
        )}
      </div>
    </div>
  );
}

export default GitTimeline;
