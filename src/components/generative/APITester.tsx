"use client";

import { useState } from "react";
import { Send, Loader2, Globe, CheckCircle, XCircle, Copy, Check } from "lucide-react";

// ============================================================================
// Types
// ============================================================================

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

export interface Header {
  key: string;
  value: string;
}

export interface APITesterProps {
  // Direct props
  endpoint?: string;
  method?: HttpMethod;
  headers?: Header[];
  body?: string;
  // Tool output format
  data?: {
    success?: boolean;
    status?: number;
    statusText?: string;
    data?: unknown;
    headers?: Record<string, string>;
    duration?: number;
    error?: string;
    // Request info added by tool
    requestUrl?: string;
    requestMethod?: HttpMethod;
    requestHeaders?: Header[];
    requestBody?: string;
  };
  success?: boolean;
}

interface APIResponse {
  status: number;
  statusText?: string;
  data: unknown;
  duration: number;
  headers?: Record<string, string>;
}

// ============================================================================
// Method Colors
// ============================================================================

const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: "bg-green-600",
  POST: "bg-blue-600",
  PUT: "bg-yellow-600",
  DELETE: "bg-red-600",
  PATCH: "bg-purple-600",
};

// ============================================================================
// APITester Component
// ============================================================================

export function APITester(props: APITesterProps) {
  console.log("[APITester] Props received:", props);

  // Extract values from either direct props or tool data
  const toolData = props.data;
  const initialEndpoint = props.endpoint || toolData?.requestUrl || "";
  const initialMethod = props.method || toolData?.requestMethod || "GET";
  const initialHeaders = props.headers || toolData?.requestHeaders || [];
  const initialBody = props.body || toolData?.requestBody;

  const [endpoint, setEndpoint] = useState(initialEndpoint);
  const [method, setMethod] = useState<HttpMethod>(initialMethod);
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<APIResponse | null>(() => {
    // If we have tool data with a response, use it
    if (toolData && (toolData.status || toolData.data)) {
      return {
        status: toolData.status || 200,
        statusText: toolData.statusText,
        data: toolData.data,
        duration: toolData.duration || 0,
        headers: toolData.headers,
      };
    }
    return null;
  });
  const [error, setError] = useState<string | null>(toolData?.error || null);
  const [copied, setCopied] = useState(false);

  const handleTest = async () => {
    if (!endpoint) return;
    
    setIsLoading(true);
    setResponse(null);
    setError(null);

    try {
      const res = await fetch("/api/mcp/http", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request",
          url: endpoint,
          method: method,
          headers: initialHeaders.reduce(
            (acc, { key, value }) => ({ ...acc, [key]: value }),
            {} as Record<string, string>
          ),
          body: initialBody ? JSON.parse(initialBody) : undefined,
        }),
      });

      const result = await res.json();

      if (result.success && result.data) {
        setResponse({
          status: result.data.status || 200,
          statusText: result.data.statusText,
          data: result.data.data,
          duration: result.data.duration || 0,
          headers: result.data.headers,
        });
      } else {
        setError(result.error || "Request failed");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setIsLoading(false);
    }
  };

  const copyResponse = () => {
    if (response?.data) {
      navigator.clipboard.writeText(JSON.stringify(response.data, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isSuccess = response && response.status >= 200 && response.status < 300;
  const hasToolResponse = !!toolData && (toolData.status || toolData.data || toolData.error);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shadow-xl">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 bg-slate-900/50">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
        </div>
        <Globe className="h-4 w-4 text-cyan-400 ml-2" />
        <span className="text-sm font-medium text-slate-200">API Tester</span>
        {response && (
          <span className="ml-auto text-xs text-slate-500">
            {response.duration}ms
          </span>
        )}
      </div>

      {/* Request Section */}
      <div className="p-4 space-y-4">
        {/* Method and URL */}
        <div className="flex gap-2">
          {/* Method Dropdown */}
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as HttpMethod)}
            className={`${METHOD_COLORS[method]} text-white text-sm font-semibold 
                       px-3 py-2 rounded-lg cursor-pointer outline-none
                       appearance-none min-w-[100px] text-center`}
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
            <option value="PATCH">PATCH</option>
          </select>

          {/* URL Input */}
          <input
            type="text"
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
            placeholder="Enter API endpoint URL..."
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2
                       text-sm text-slate-300 font-mono outline-none focus:border-blue-500
                       transition-colors"
          />

          {/* Test Button */}
          <button
            onClick={handleTest}
            disabled={isLoading || !endpoint}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500
                       disabled:bg-slate-700 disabled:cursor-not-allowed
                       text-white text-sm font-medium rounded-lg transition-colors"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Testing...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send
              </>
            )}
          </button>
        </div>

        {/* Headers Preview */}
        {initialHeaders && initialHeaders.length > 0 && (
          <div className="bg-slate-800 rounded-lg p-3">
            <p className="text-xs font-medium text-slate-400 mb-2">Headers</p>
            <div className="space-y-1">
              {initialHeaders.map(({ key, value }, index) => (
                <div key={`${key}-${index}`} className="flex text-xs font-mono">
                  <span className="text-purple-400">{key}:</span>
                  <span className="text-slate-300 ml-2">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Body Preview */}
        {initialBody && (
          <div className="bg-slate-800 rounded-lg p-3">
            <p className="text-xs font-medium text-slate-400 mb-2">
              Request Body
            </p>
            <pre className="text-xs font-mono text-slate-300 overflow-x-auto">
              {(() => {
                try {
                  return JSON.stringify(JSON.parse(initialBody), null, 2);
                } catch {
                  return initialBody;
                }
              })()}
            </pre>
          </div>
        )}
      </div>

      {/* Error Section */}
      {error && (
        <div className="border-t border-slate-800 p-4">
          <div className="flex items-center gap-2 text-red-400">
            <XCircle className="h-4 w-4" />
            <span className="text-sm font-medium">Error</span>
          </div>
          <p className="mt-2 text-sm text-red-300">{error}</p>
        </div>
      )}

      {/* Response Section */}
      {response && (
        <div className="border-t border-slate-800 p-4">
          {/* Status */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {isSuccess ? (
                <CheckCircle className="h-4 w-4 text-green-400" />
              ) : (
                <XCircle className="h-4 w-4 text-red-400" />
              )}
              <span
                className={`text-sm font-semibold ${
                  isSuccess ? "text-green-400" : "text-red-400"
                }`}
              >
                Status: {response.status} {response.statusText || ""}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                {response.duration}ms
              </span>
              <button
                onClick={copyResponse}
                className="p-1.5 rounded-md hover:bg-slate-700 transition-colors text-slate-400 hover:text-white"
                title="Copy response"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Response Headers */}
          {response.headers && Object.keys(response.headers).length > 0 && (
            <div className="bg-slate-800 rounded-lg p-3 mb-3">
              <p className="text-xs font-medium text-slate-400 mb-2">Response Headers</p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {Object.entries(response.headers).slice(0, 10).map(([key, value]) => (
                  <div key={key} className="flex text-xs font-mono">
                    <span className="text-cyan-400">{key}:</span>
                    <span className="text-slate-300 ml-2 truncate">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Response Body */}
          <div className="bg-slate-800 rounded-lg p-3 overflow-x-auto">
            <p className="text-xs font-medium text-slate-400 mb-2">Response Body</p>
            <pre className="text-xs font-mono text-slate-300 max-h-80 overflow-y-auto">
              {typeof response.data === "string"
                ? response.data
                : JSON.stringify(response.data, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* No response hint for tool results */}
      {!response && !error && hasToolResponse === false && endpoint && (
        <div className="border-t border-slate-800 p-4">
          <p className="text-sm text-slate-500 text-center">
            Click &quot;Send&quot; to test the endpoint
          </p>
        </div>
      )}
    </div>
  );
}

export default APITester;
