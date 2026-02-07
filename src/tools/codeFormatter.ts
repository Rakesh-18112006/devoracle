import { TerminalTool } from "./terminal";

// ============================================================================
// Types
// ============================================================================

export type SupportedLanguage =
  | "javascript"
  | "typescript"
  | "json"
  | "html"
  | "css"
  | "scss"
  | "markdown"
  | "yaml"
  | "python"
  | "sql";

export interface FormatterResult {
  success: boolean;
  error?: string;
}

export interface FormatCodeResult extends FormatterResult {
  code?: string;
  language?: SupportedLanguage;
  formatted?: boolean;
}

export interface LintIssue {
  line: number;
  column: number;
  severity: "error" | "warning";
  message: string;
  ruleId: string | null;
}

export interface LintResult extends FormatterResult {
  filepath?: string;
  issues?: LintIssue[];
  errorCount?: number;
  warningCount?: number;
  fixableCount?: number;
}

export interface FixResult extends FormatterResult {
  filepath?: string;
  fixedCount?: number;
  output?: string;
}

// ============================================================================
// Language Extensions Mapping
// ============================================================================

const LANGUAGE_EXTENSIONS: Record<string, SupportedLanguage> = {
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  json: "json",
  html: "html",
  htm: "html",
  css: "css",
  scss: "scss",
  sass: "scss",
  md: "markdown",
  markdown: "markdown",
  yml: "yaml",
  yaml: "yaml",
  py: "python",
  sql: "sql",
};

// ============================================================================
// CodeFormatterTool Class
// ============================================================================

export class CodeFormatterTool {
  private terminal: TerminalTool;
  private defaultCwd: string;

  constructor(cwd?: string) {
    this.terminal = new TerminalTool({ cwd });
    this.defaultCwd = cwd || process.cwd();
  }

  // ==========================================================================
  // Format Methods
  // ==========================================================================

  /**
   * Format code based on language
   * Placeholder implementation - can be extended with Prettier integration
   */
  async formatCode(
    code: string,
    language: SupportedLanguage,
  ): Promise<FormatCodeResult> {
    try {
      // Placeholder: Return code as-is
      // In the future, this can integrate with Prettier API
      // Example: const prettier = await import('prettier');
      //          const formatted = await prettier.format(code, { parser: getParser(language) });

      return {
        success: true,
        code: code,
        language,
        formatted: false, // Indicates no actual formatting was done (placeholder)
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to format code",
        code,
        language,
      };
    }
  }

  /**
   * Format code using Prettier CLI (if installed)
   */
  async formatWithPrettier(
    filepath: string,
    cwd?: string,
  ): Promise<FormatterResult & { output?: string }> {
    try {
      const result = await this.terminal.execute(
        `npx prettier --write "${filepath}"`,
        cwd || this.defaultCwd,
      );

      return {
        success: result.success,
        output: result.output,
        error: result.success ? undefined : result.error,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to run Prettier",
      };
    }
  }

  /**
   * Check formatting without writing (dry-run)
   */
  async checkFormatting(
    filepath: string,
    cwd?: string,
  ): Promise<FormatterResult & { needsFormatting?: boolean }> {
    try {
      const result = await this.terminal.execute(
        `npx prettier --check "${filepath}"`,
        cwd || this.defaultCwd,
      );

      return {
        success: true,
        needsFormatting: !result.success, // Prettier returns non-zero if formatting needed
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to check formatting",
      };
    }
  }

  // ==========================================================================
  // Lint Methods
  // ==========================================================================

  /**
   * Lint a file using ESLint
   */
  async lintCode(filepath: string, cwd?: string): Promise<LintResult> {
    try {
      const result = await this.terminal.execute(
        `npx eslint "${filepath}" --format json`,
        cwd || this.defaultCwd,
      );

      // ESLint returns exit code 1 if there are errors
      const output = result.output || result.error || "[]";

      try {
        const lintResults = JSON.parse(output);
        const fileResult = lintResults[0] || {};

        const issues: LintIssue[] = (fileResult.messages || []).map(
          (msg: {
            line: number;
            column: number;
            severity: number;
            message: string;
            ruleId: string | null;
          }) => ({
            line: msg.line,
            column: msg.column,
            severity: msg.severity === 2 ? "error" : "warning",
            message: msg.message,
            ruleId: msg.ruleId,
          }),
        );

        return {
          success: true,
          filepath,
          issues,
          errorCount: fileResult.errorCount || 0,
          warningCount: fileResult.warningCount || 0,
          fixableCount:
            (fileResult.fixableErrorCount || 0) +
            (fileResult.fixableWarningCount || 0),
        };
      } catch {
        // If JSON parsing fails, return raw output as error
        return {
          success: false,
          filepath,
          error: output,
          issues: [],
          errorCount: 0,
          warningCount: 0,
        };
      }
    } catch (error) {
      return {
        success: false,
        filepath,
        error: error instanceof Error ? error.message : "Failed to run ESLint",
      };
    }
  }

  /**
   * Lint multiple files or directory
   */
  async lintDirectory(
    dirpath: string,
    extensions: string[] = ["js", "ts", "jsx", "tsx"],
    cwd?: string,
  ): Promise<LintResult & { files?: number }> {
    try {
      const extPattern = extensions.join(",");
      const result = await this.terminal.execute(
        `npx eslint "${dirpath}" --ext .${extPattern.replace(/,/g, ",.")} --format json`,
        cwd || this.defaultCwd,
      );

      const output = result.output || result.error || "[]";

      try {
        const lintResults = JSON.parse(output);
        let totalErrors = 0;
        let totalWarnings = 0;
        let totalFixable = 0;
        const allIssues: LintIssue[] = [];

        for (const fileResult of lintResults) {
          totalErrors += fileResult.errorCount || 0;
          totalWarnings += fileResult.warningCount || 0;
          totalFixable +=
            (fileResult.fixableErrorCount || 0) +
            (fileResult.fixableWarningCount || 0);

          for (const msg of fileResult.messages || []) {
            allIssues.push({
              line: msg.line,
              column: msg.column,
              severity: msg.severity === 2 ? "error" : "warning",
              message: `[${fileResult.filePath}] ${msg.message}`,
              ruleId: msg.ruleId,
            });
          }
        }

        return {
          success: true,
          issues: allIssues,
          errorCount: totalErrors,
          warningCount: totalWarnings,
          fixableCount: totalFixable,
          files: lintResults.length,
        };
      } catch {
        return {
          success: false,
          error: output,
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to run ESLint",
      };
    }
  }

  /**
   * Fix linting issues automatically using ESLint --fix
   */
  async fixCode(filepath: string, cwd?: string): Promise<FixResult> {
    try {
      const result = await this.terminal.execute(
        `npx eslint "${filepath}" --fix`,
        cwd || this.defaultCwd,
      );

      return {
        success: result.success,
        filepath,
        output: result.output,
        error: result.success ? undefined : result.error,
      };
    } catch (error) {
      return {
        success: false,
        filepath,
        error:
          error instanceof Error ? error.message : "Failed to run ESLint fix",
      };
    }
  }

  /**
   * Fix linting issues in a directory
   */
  async fixDirectory(
    dirpath: string,
    extensions: string[] = ["js", "ts", "jsx", "tsx"],
    cwd?: string,
  ): Promise<FixResult> {
    try {
      const extPattern = extensions.join(",");
      const result = await this.terminal.execute(
        `npx eslint "${dirpath}" --ext .${extPattern.replace(/,/g, ",.")} --fix`,
        cwd || this.defaultCwd,
      );

      return {
        success: result.success,
        output: result.output,
        error: result.success ? undefined : result.error,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to run ESLint fix",
      };
    }
  }

  // ==========================================================================
  // Utility Methods
  // ==========================================================================

  /**
   * Detect language from file extension
   */
  detectLanguage(filepath: string): SupportedLanguage | null {
    const ext = filepath.split(".").pop()?.toLowerCase();
    if (ext && ext in LANGUAGE_EXTENSIONS) {
      return LANGUAGE_EXTENSIONS[ext];
    }
    return null;
  }

  /**
   * Check if ESLint is available
   */
  async isEslintAvailable(): Promise<boolean> {
    const result = await this.terminal.execute("npx eslint --version");
    return result.success;
  }

  /**
   * Check if Prettier is available
   */
  async isPrettierAvailable(): Promise<boolean> {
    const result = await this.terminal.execute("npx prettier --version");
    return result.success;
  }

  /**
   * Get default working directory
   */
  getCwd(): string {
    return this.defaultCwd;
  }

  /**
   * Set default working directory
   */
  setCwd(cwd: string): void {
    this.defaultCwd = cwd;
    this.terminal.setCwd(cwd);
  }
}

// ============================================================================
// Default Export - Singleton Instance
// ============================================================================

export const codeFormatterTool = new CodeFormatterTool();
