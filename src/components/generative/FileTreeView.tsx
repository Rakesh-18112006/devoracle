"use client";

import React, { useState, useEffect } from "react";
import {
  FolderIcon,
  FolderOpenIcon,
  ChevronRight,
  ChevronDown,
  FileCode,
  FileJson,
  FileText,
  File,
  RefreshCw,
} from "lucide-react";

// ============================================================================
// Types
// ============================================================================

export interface FileNode {
  name?: string;
  type?: "file" | "folder" | "directory";
  path?: string;
  children?: FileNode[];
}

interface FileTreeNodeProps {
  node: FileNode;
  depth: number;
  onFileClick?: (path: string) => void;
}

// ============================================================================
// Helper: Get file icon based on extension
// ============================================================================

function getFileIcon(filename: string) {
  const ext = filename.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "js":
    case "jsx":
    case "ts":
    case "tsx":
      return <FileCode className="h-4 w-4 text-yellow-400 flex-shrink-0" />;
    case "json":
      return <FileJson className="h-4 w-4 text-yellow-600 flex-shrink-0" />;
    case "html":
      return <FileCode className="h-4 w-4 text-orange-400 flex-shrink-0" />;
    case "css":
    case "scss":
      return <FileCode className="h-4 w-4 text-blue-400 flex-shrink-0" />;
    case "md":
    case "txt":
      return <FileText className="h-4 w-4 text-slate-400 flex-shrink-0" />;
    default:
      return <File className="h-4 w-4 text-slate-400 flex-shrink-0" />;
  }
}

// ============================================================================
// FileTreeNode Component (Recursive)
// ============================================================================

function FileTreeNode({ node, depth, onFileClick }: FileTreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(depth < 2); // Auto-expand first 2 levels

  // Flexible folder detection
  const nodeType = String(node.type || "").toLowerCase();
  const hasChildrenArray =
    Array.isArray(node.children) && node.children.length > 0;
  const nameEndsWithSlash = (node.name || "").endsWith("/");
  const isFolder =
    nodeType === "folder" ||
    nodeType === "directory" ||
    nodeType === "dir" ||
    hasChildrenArray ||
    nameEndsWithSlash;

  const hasChildren = hasChildrenArray;
  const name = (node.name || "unnamed").replace(/\/$/, "");
  const path = node.path || name;

  const handleClick = () => {
    if (isFolder) {
      setIsExpanded(!isExpanded);
    } else if (onFileClick) {
      onFileClick(path);
    }
  };

  const paddingLeft = depth * 16 + 12;

  return (
    <div className="select-none">
      {/* Node Item */}
      <div
        onClick={handleClick}
        style={{ paddingLeft: `${paddingLeft}px` }}
        className="flex items-center gap-2 py-1.5 pr-3 cursor-pointer
                   text-slate-300 hover:bg-blue-600/20 hover:text-white
                   transition-all duration-150 rounded-md mx-1 group"
      >
        {/* Expand/Collapse Icon for Folders */}
        {isFolder ? (
          <span className="text-slate-500 w-4 h-4 flex items-center justify-center transition-transform duration-200">
            {hasChildren ? (
              isExpanded ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )
            ) : (
              <span className="w-3.5" />
            )}
          </span>
        ) : (
          <span className="w-4" />
        )}

        {/* File/Folder Icon */}
        {isFolder ? (
          isExpanded ? (
            <FolderOpenIcon className="h-4 w-4 text-blue-400 flex-shrink-0" />
          ) : (
            <FolderIcon className="h-4 w-4 text-blue-400 flex-shrink-0" />
          )
        ) : (
          getFileIcon(name)
        )}

        {/* Name */}
        <span className="text-sm truncate group-hover:text-white">{name}</span>
      </div>

      {/* Children (Recursive) - with animation */}
      {isFolder && hasChildren && isExpanded && (
        <div className="animate-in slide-in-from-top-1 duration-200">
          {node
            .children!.filter(
              (child): child is FileNode =>
                child != null && typeof child === "object",
            )
            .map((child, index) => (
              <FileTreeNode
                key={`${child.path || child.name || "child"}-${index}`}
                node={child}
                depth={depth + 1}
                onFileClick={onFileClick}
              />
            ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// FileTreeView Component
// ============================================================================

// Deep extraction of files from ANY possible structure
function deepExtractFiles(obj: unknown, depth = 0): FileNode[] {
  if (depth > 15) return []; // Prevent infinite recursion

  // Handle null/undefined
  if (obj === null || obj === undefined) return [];

  // Handle string (try to parse as JSON)
  if (typeof obj === "string") {
    try {
      return deepExtractFiles(JSON.parse(obj), depth + 1);
    } catch {
      return [];
    }
  }

  // Handle array directly
  if (Array.isArray(obj)) {
    // Check if it looks like a files array
    if (obj.length > 0 && typeof obj[0] === "object" && obj[0] !== null) {
      const first = obj[0] as Record<string, unknown>;
      if (first.name || first.path || first.type || first.children) {
        return obj as FileNode[];
      }
    }
    // Try to extract from array items
    for (const item of obj) {
      const result = deepExtractFiles(item, depth + 1);
      if (result.length > 0) return result;
    }
    return [];
  }

  // Handle object
  if (typeof obj === "object") {
    const data = obj as Record<string, unknown>;

    // Priority order for extraction - check nested paths first
    // Handle { success: true, data: { success: true, files: [...] } }
    if (data.data && typeof data.data === "object") {
      const nestedData = data.data as Record<string, unknown>;
      if (nestedData.files && Array.isArray(nestedData.files)) {
        return nestedData.files as FileNode[];
      }
      if (nestedData.data && typeof nestedData.data === "object") {
        const doubleNested = nestedData.data as Record<string, unknown>;
        if (doubleNested.files && Array.isArray(doubleNested.files)) {
          return doubleNested.files as FileNode[];
        }
      }
    }

    // Direct files array
    if (data.files && Array.isArray(data.files)) {
      return data.files as FileNode[];
    }

    // Priority order for other keys
    const keys = ["tree", "structure", "items", "nodes", "children", "result"];

    for (const key of keys) {
      if (data[key]) {
        const result = deepExtractFiles(data[key], depth + 1);
        if (result.length > 0) return result;
      }
    }

    // Check if this object itself is a file node
    if (data.name || data.path) {
      return [data as FileNode];
    }

    // Try all other keys
    for (const key of Object.keys(data)) {
      if (!keys.includes(key) && key !== "success" && key !== "error") {
        const result = deepExtractFiles(data[key], depth + 1);
        if (result.length > 0) return result;
      }
    }
  }

  return [];
}

// Direct extraction for the EXACT API format: { success, data: { success, files: [...] } }
function extractFilesFromApiResponse(
  props: Record<string, unknown>,
): FileNode[] {
  // Direct path: props.data.files
  if (props.data && typeof props.data === "object") {
    const data = props.data as Record<string, unknown>;
    if (data.files && Array.isArray(data.files)) {
      console.log("[FileTreeView] Found files at props.data.files");
      return data.files as FileNode[];
    }
    // Double nested: props.data.data.files
    if (data.data && typeof data.data === "object") {
      const nested = data.data as Record<string, unknown>;
      if (nested.files && Array.isArray(nested.files)) {
        console.log("[FileTreeView] Found files at props.data.data.files");
        return nested.files as FileNode[];
      }
    }
  }

  // Direct: props.files
  if (props.files && Array.isArray(props.files)) {
    console.log("[FileTreeView] Found files at props.files");
    return props.files as FileNode[];
  }

  // Fallback to deep extraction
  return deepExtractFiles(props);
}

export function FileTreeView(props: Record<string, unknown>) {
  const [fetchedFiles, setFetchedFiles] = useState<FileNode[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [_hasFetched, setHasFetched] = useState(false);

  // DETAILED DEBUG - show everything
  console.log("=".repeat(60));
  console.log("[FileTreeView] COMPONENT RENDERED");
  console.log("[FileTreeView] props type:", typeof props);
  console.log("[FileTreeView] props is null:", props === null);
  console.log("[FileTreeView] props is undefined:", props === undefined);
  console.log("[FileTreeView] props keys:", props ? Object.keys(props) : "N/A");
  console.log("[FileTreeView] Full props:", JSON.stringify(props, null, 2));
  console.log("=".repeat(60));

  const propsFiles = React.useMemo(() => {
    console.log("[FileTreeView] useMemo running...");

    if (!props || Object.keys(props).length === 0) {
      console.log("[FileTreeView] ERROR: Props is empty or undefined!");
      return [];
    }

    // Use the direct extraction first
    let extracted = extractFilesFromApiResponse(props);

    console.log("[FileTreeView] After extraction, count:", extracted.length);

    // Filter out invalid entries
    extracted = extracted.filter(
      (f): f is FileNode =>
        f != null && typeof f === "object" && (!!f.name || !!f.path),
    );

    console.log("[FileTreeView] After filter, count:", extracted.length);

    return extracted;
  }, [props]);

  // Store initial files to prevent re-fetching on re-renders
  const [initialPropsFiles] = useState(() => propsFiles);

  // Auto-fetch ONLY on mount if no files from initial props
  useEffect(() => {
    if (initialPropsFiles.length === 0) {
      console.log("[FileTreeView] No files from props, auto-fetching...");
      setIsLoading(true);
      fetch("/api/mcp/filesystem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "list", dirpath: "." }),
      })
        .then((res) => res.json())
        .then((result) => {
          let files: FileNode[] = [];
          if (result?.data?.files) files = result.data.files;
          else if (result?.files) files = result.files;
          files = files.filter(
            (f): f is FileNode =>
              f != null && typeof f === "object" && (!!f.name || !!f.path),
          );
          setFetchedFiles(files);
          setHasFetched(true);
        })
        .catch((err) => setError(err.message))
        .finally(() => setIsLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchFiles = async () => {
    if (isLoading) return; // Prevent double fetch
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/mcp/filesystem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "list", dirpath: "." }),
      });

      const result = await response.json();
      console.log("[FileTreeView] Fetch result:", result);

      // Extract files from response
      let files: FileNode[] = [];
      if (result?.data?.files) {
        files = result.data.files;
      } else if (result?.files) {
        files = result.files;
      } else if (Array.isArray(result)) {
        files = result;
      }

      // Filter valid files
      files = files.filter(
        (f): f is FileNode =>
          f != null && typeof f === "object" && (!!f.name || !!f.path),
      );

      console.log("[FileTreeView] Fetched files count:", files.length);
      setFetchedFiles(files);
      setHasFetched(true);
    } catch (err) {
      console.error("[FileTreeView] Fetch error:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch files");
    } finally {
      setIsLoading(false);
    }
  };

  // Use props files if available, otherwise use fetched files
  const files = propsFiles.length > 0 ? propsFiles : fetchedFiles;

  const handleFileClick = (path: string) => {
    console.log("File clicked:", path);
  };

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
      {/* macOS-style Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700 bg-slate-800/50">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-400 transition-colors cursor-pointer" />
          <div className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-400 transition-colors cursor-pointer" />
          <div className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-400 transition-colors cursor-pointer" />
        </div>
        <div className="flex items-center gap-2 ml-3">
          <FolderIcon className="h-4 w-4 text-blue-400" />
          <span className="text-sm font-medium text-slate-200">
            Project Structure
          </span>
        </div>
        {files.length > 0 && (
          <span className="text-xs text-slate-500 ml-auto bg-slate-800 px-2 py-0.5 rounded-full">
            {files.length} {files.length === 1 ? "item" : "items"}
          </span>
        )}
        {/* Refresh button */}
        <button
          onClick={() => {
            setHasFetched(false);
            fetchFiles();
          }}
          disabled={isLoading}
          className="ml-auto p-1.5 rounded-md hover:bg-slate-700 transition-colors text-slate-400 hover:text-white disabled:opacity-50"
          title="Refresh"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Tree Content */}
      <div className="py-2 max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {isLoading ? (
          <div className="px-4 py-8 text-center">
            <RefreshCw className="h-8 w-8 text-blue-400 mx-auto mb-2 animate-spin" />
            <p className="text-slate-400 text-sm">Loading project files...</p>
          </div>
        ) : error ? (
          <div className="px-4 py-4 text-center">
            <p className="text-red-400 text-sm mb-2">{error}</p>
            <button
              onClick={fetchFiles}
              className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs rounded-md transition-colors"
            >
              Retry
            </button>
          </div>
        ) : files.length > 0 ? (
          files.map((node, index) => (
            <FileTreeNode
              key={`${node.path || node.name || "item"}-${index}`}
              node={node}
              depth={0}
              onFileClick={handleFileClick}
            />
          ))
        ) : (
          <div className="px-4 py-4 text-center">
            <FolderIcon className="h-8 w-8 text-slate-600 mx-auto mb-2" />
            <p className="text-slate-400 text-sm font-medium mb-2">
              No files to display
            </p>
            <button
              onClick={fetchFiles}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs rounded-md transition-colors"
            >
              Load Files
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default FileTreeView;
