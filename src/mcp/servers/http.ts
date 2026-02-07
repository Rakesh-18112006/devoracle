import axios, { AxiosError, AxiosRequestConfig, Method } from "axios";

// ============================================================================
// Types
// ============================================================================

export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "DELETE"
  | "PATCH"
  | "HEAD"
  | "OPTIONS";

export interface HttpResult {
  success: boolean;
  error?: string;
}

export interface HttpResponse extends HttpResult {
  status?: number;
  statusText?: string;
  data?: unknown;
  headers?: Record<string, string>;
  duration?: number;
}

export interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string>;
  timeout?: number;
  auth?: {
    username: string;
    password: string;
  };
}

// ============================================================================
// HttpMCP Class
// ============================================================================

export class HttpMCP {
  private defaultTimeout: number;
  private defaultHeaders: Record<string, string>;

  constructor(options?: {
    timeout?: number;
    headers?: Record<string, string>;
  }) {
    this.defaultTimeout = options?.timeout || 30000;
    this.defaultHeaders = options?.headers || {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
  }

  // ==========================================================================
  // Core Request Method
  // ==========================================================================

  /**
   * Make an HTTP request
   */
  async request(
    url: string,
    method: HttpMethod,
    headers?: Record<string, string>,
    body?: unknown,
  ): Promise<HttpResponse> {
    const startTime = Date.now();

    try {
      const config: AxiosRequestConfig = {
        url,
        method: method as Method,
        headers: {
          ...this.defaultHeaders,
          ...headers,
        },
        timeout: this.defaultTimeout,
        validateStatus: () => true, // Don't throw on any status code
      };

      // Add body for methods that support it
      if (body && ["POST", "PUT", "PATCH"].includes(method)) {
        config.data = body;
      }

      const response = await axios(config);
      const duration = Date.now() - startTime;

      return {
        success: response.status >= 200 && response.status < 300,
        status: response.status,
        statusText: response.statusText,
        data: response.data,
        headers: response.headers as Record<string, string>,
        duration,
      };
    } catch (error) {
      const duration = Date.now() - startTime;

      return {
        success: false,
        error: this.formatError(error),
        duration,
      };
    }
  }

  // ==========================================================================
  // Convenience Methods
  // ==========================================================================

  /**
   * Make a GET request
   */
  async get(
    url: string,
    headers?: Record<string, string>,
    options?: RequestOptions,
  ): Promise<HttpResponse> {
    const finalUrl = this.buildUrl(url, options?.params);
    return this.request(finalUrl, "GET", { ...headers, ...options?.headers });
  }

  /**
   * Make a POST request
   */
  async post(
    url: string,
    body?: unknown,
    headers?: Record<string, string>,
    options?: RequestOptions,
  ): Promise<HttpResponse> {
    const finalUrl = this.buildUrl(url, options?.params);
    return this.request(
      finalUrl,
      "POST",
      { ...headers, ...options?.headers },
      body,
    );
  }

  /**
   * Make a PUT request
   */
  async put(
    url: string,
    body?: unknown,
    headers?: Record<string, string>,
    options?: RequestOptions,
  ): Promise<HttpResponse> {
    const finalUrl = this.buildUrl(url, options?.params);
    return this.request(
      finalUrl,
      "PUT",
      { ...headers, ...options?.headers },
      body,
    );
  }

  /**
   * Make a PATCH request
   */
  async patch(
    url: string,
    body?: unknown,
    headers?: Record<string, string>,
    options?: RequestOptions,
  ): Promise<HttpResponse> {
    const finalUrl = this.buildUrl(url, options?.params);
    return this.request(
      finalUrl,
      "PATCH",
      { ...headers, ...options?.headers },
      body,
    );
  }

  /**
   * Make a DELETE request
   */
  async delete(
    url: string,
    headers?: Record<string, string>,
    options?: RequestOptions,
  ): Promise<HttpResponse> {
    const finalUrl = this.buildUrl(url, options?.params);
    return this.request(finalUrl, "DELETE", {
      ...headers,
      ...options?.headers,
    });
  }

  /**
   * Make a HEAD request
   */
  async head(
    url: string,
    headers?: Record<string, string>,
  ): Promise<HttpResponse> {
    return this.request(url, "HEAD", headers);
  }

  // ==========================================================================
  // Helper Methods
  // ==========================================================================

  /**
   * Build URL with query parameters
   */
  private buildUrl(baseUrl: string, params?: Record<string, string>): string {
    if (!params || Object.keys(params).length === 0) {
      return baseUrl;
    }

    const url = new URL(baseUrl);
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.append(key, value);
    }
    return url.toString();
  }

  /**
   * Format error message
   */
  private formatError(error: unknown): string {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;

      // Network errors
      if (axiosError.code === "ECONNREFUSED") {
        return "Connection refused. The server may be down.";
      }
      if (axiosError.code === "ENOTFOUND") {
        return "Host not found. Please check the URL.";
      }
      if (
        axiosError.code === "ETIMEDOUT" ||
        axiosError.code === "ECONNABORTED"
      ) {
        return "Request timed out. The server took too long to respond.";
      }

      // Server responded with error
      if (axiosError.response) {
        return `HTTP ${axiosError.response.status}: ${axiosError.response.statusText}`;
      }

      return axiosError.message;
    }

    if (error instanceof Error) {
      return error.message;
    }

    return "Unknown error occurred";
  }

  /**
   * Set default headers
   */
  setDefaultHeaders(headers: Record<string, string>): void {
    this.defaultHeaders = { ...this.defaultHeaders, ...headers };
  }

  /**
   * Set default timeout
   */
  setDefaultTimeout(timeout: number): void {
    this.defaultTimeout = timeout;
  }
}

// ============================================================================
// Default Export - Singleton Instance
// ============================================================================

export const httpServer = new HttpMCP();
