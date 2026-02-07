import { exec } from "child_process";
import { promisify } from "util";

// ============================================================================
// Promisified exec
// ============================================================================

const execAsync = promisify(exec);

// ============================================================================
// Types
// ============================================================================

export interface TerminalResult {
  success: boolean;
  output?: string;
  error?: string;
  command: string;
  cwd?: string;
  exitCode?: number;
  duration?: number;
}

export interface ExecOptions {
  cwd?: string;
  timeout?: number;
  env?: Record<string, string>;
  maxBuffer?: number;
}

// ============================================================================
// TerminalTool Class
// ============================================================================

export class TerminalTool {
  private defaultCwd: string;
  private defaultTimeout: number;
  private maxBuffer: number;

  constructor(options?: {
    cwd?: string;
    timeout?: number;
    maxBuffer?: number;
  }) {
    this.defaultCwd = options?.cwd || process.cwd();
    this.defaultTimeout = options?.timeout || 60000; // 60 seconds
    this.maxBuffer = options?.maxBuffer || 1024 * 1024 * 10; // 10MB
  }

  // ==========================================================================
  // Core Execute Method
  // ==========================================================================

  /**
   * Execute a shell command
   */
  async execute(command: string, cwd?: string): Promise<TerminalResult> {
    const startTime = Date.now();
    const workingDir = cwd || this.defaultCwd;

    try {
      const { stdout, stderr } = await execAsync(command, {
        cwd: workingDir,
        timeout: this.defaultTimeout,
        maxBuffer: this.maxBuffer,
        env: { ...process.env },
      });

      const duration = Date.now() - startTime;

      // Combine stdout and stderr (stderr might have warnings)
      const output = stdout + (stderr ? `\n${stderr}` : "");

      return {
        success: true,
        output: output.trim(),
        command,
        cwd: workingDir,
        exitCode: 0,
        duration,
      };
    } catch (error) {
      const duration = Date.now() - startTime;

      // Handle exec error which includes exit code
      if (error && typeof error === "object" && "code" in error) {
        const execError = error as {
          code: number;
          stdout?: string;
          stderr?: string;
          message: string;
        };

        return {
          success: false,
          output: execError.stdout?.trim(),
          error: execError.stderr?.trim() || execError.message,
          command,
          cwd: workingDir,
          exitCode: typeof execError.code === "number" ? execError.code : 1,
          duration,
        };
      }

      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
        command,
        cwd: workingDir,
        exitCode: 1,
        duration,
      };
    }
  }

  // ==========================================================================
  // Package Manager Methods
  // ==========================================================================

  /**
   * Execute an npm command
   */
  async runNpm(command: string, cwd?: string): Promise<TerminalResult> {
    const fullCommand = `npm ${command}`;
    return this.execute(fullCommand, cwd);
  }

  /**
   * Execute a pip command
   */
  async runPip(command: string, cwd?: string): Promise<TerminalResult> {
    // Try pip3 first, fallback to pip
    const pip = process.platform === "win32" ? "pip" : "pip3";
    const fullCommand = `${pip} ${command}`;
    return this.execute(fullCommand, cwd);
  }

  /**
   * Execute a yarn command
   */
  async runYarn(command: string, cwd?: string): Promise<TerminalResult> {
    const fullCommand = `yarn ${command}`;
    return this.execute(fullCommand, cwd);
  }

  /**
   * Execute a pnpm command
   */
  async runPnpm(command: string, cwd?: string): Promise<TerminalResult> {
    const fullCommand = `pnpm ${command}`;
    return this.execute(fullCommand, cwd);
  }

  // ==========================================================================
  // Project Commands
  // ==========================================================================

  /**
   * Build the project using npm run build
   */
  async buildProject(cwd?: string): Promise<TerminalResult> {
    return this.runNpm("run build", cwd);
  }

  /**
   * Run tests using npm test
   */
  async runTests(cwd?: string): Promise<TerminalResult> {
    return this.runNpm("test", cwd);
  }

  /**
   * Install dependencies using npm install
   */
  async installDependencies(cwd?: string): Promise<TerminalResult> {
    return this.runNpm("install", cwd);
  }

  /**
   * Run development server
   */
  async runDev(cwd?: string): Promise<TerminalResult> {
    return this.runNpm("run dev", cwd);
  }

  /**
   * Run linting
   */
  async runLint(cwd?: string): Promise<TerminalResult> {
    return this.runNpm("run lint", cwd);
  }

  /**
   * Run type checking
   */
  async runTypeCheck(cwd?: string): Promise<TerminalResult> {
    return this.runNpm("run type-check", cwd);
  }

  // ==========================================================================
  // Git Commands (Quick helpers)
  // ==========================================================================

  /**
   * Get git status
   */
  async gitStatus(cwd?: string): Promise<TerminalResult> {
    return this.execute("git status --short", cwd);
  }

  /**
   * Git add all and commit
   */
  async gitCommit(message: string, cwd?: string): Promise<TerminalResult> {
    const escapedMessage = message.replace(/"/g, '\\"');
    return this.execute(`git add . && git commit -m "${escapedMessage}"`, cwd);
  }

  // ==========================================================================
  // Utility Methods
  // ==========================================================================

  /**
   * Check if a command exists
   */
  async commandExists(command: string): Promise<boolean> {
    const checkCommand = process.platform === "win32" ? "where" : "which";
    const result = await this.execute(`${checkCommand} ${command}`);
    return result.success;
  }

  /**
   * Get current working directory
   */
  getCwd(): string {
    return this.defaultCwd;
  }

  /**
   * Set default working directory
   */
  setCwd(cwd: string): void {
    this.defaultCwd = cwd;
  }

  /**
   * Set default timeout
   */
  setTimeout(timeout: number): void {
    this.defaultTimeout = timeout;
  }
}

// ============================================================================
// Default Export - Singleton Instance
// ============================================================================

export const terminalTool = new TerminalTool();
