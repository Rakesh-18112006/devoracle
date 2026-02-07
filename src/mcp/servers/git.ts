import simpleGit, { SimpleGit, StatusResult } from "simple-git";

// ============================================================================
// Types
// ============================================================================

export interface GitResult {
  success: boolean;
  error?: string;
}

export interface InitResult extends GitResult {
  initialized?: boolean;
}

export interface CommitResult extends GitResult {
  hash?: string;
  message?: string;
}

export interface CommitLogEntry {
  hash: string;
  message: string;
  author: string;
  date: string;
  branch: string;
}

export interface GitLogResult extends GitResult {
  commits?: CommitLogEntry[];
}

export interface BranchResult extends GitResult {
  branch?: string;
}

export interface CheckoutResult extends GitResult {
  branch?: string;
}

export interface FileStatus {
  path: string;
  status: "modified" | "added" | "deleted" | "untracked" | "renamed";
}

export interface StatusResultData extends GitResult {
  branch?: string;
  isClean?: boolean;
  files?: FileStatus[];
  ahead?: number;
  behind?: number;
}

// ============================================================================
// GitMCP Class
// ============================================================================

export class GitMCP {
  private git: SimpleGit;
  private baseDir: string;

  constructor(baseDir: string = process.cwd()) {
    this.baseDir = baseDir;
    this.git = simpleGit({
      baseDir: this.baseDir,
      binary: "git",
      maxConcurrentProcesses: 6,
      trimmed: true,
    });
  }

  // ==========================================================================
  // Public Methods
  // ==========================================================================

  /**
   * Initialize a new git repository
   */
  async init(): Promise<InitResult> {
    try {
      await this.git.init();

      return {
        success: true,
        initialized: true,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to initialize repository",
      };
    }
  }

  /**
   * Stage all changes and commit with a message
   */
  async commit(message: string): Promise<CommitResult> {
    try {
      // Stage all changes
      await this.git.add(".");

      // Commit with message
      const result = await this.git.commit(message);

      return {
        success: true,
        hash: result.commit ? result.commit.slice(0, 7) : undefined,
        message,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to commit changes",
      };
    }
  }

  /**
   * Get commit history
   */
  async getLog(limit: number = 10): Promise<GitLogResult> {
    try {
      const log = await this.git.log({ maxCount: limit });
      const currentBranch = await this.getCurrentBranch();

      const commits: CommitLogEntry[] = log.all.map((entry) => ({
        hash: entry.hash.slice(0, 7),
        message: entry.message,
        author: entry.author_name,
        date: entry.date,
        branch: currentBranch,
      }));

      return {
        success: true,
        commits,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to get commit log",
      };
    }
  }

  /**
   * Create and checkout a new branch
   */
  async createBranch(branchName: string): Promise<BranchResult> {
    try {
      await this.git.checkoutLocalBranch(branchName);

      return {
        success: true,
        branch: branchName,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to create branch",
      };
    }
  }

  /**
   * Checkout an existing branch
   */
  async checkout(branchName: string): Promise<CheckoutResult> {
    try {
      await this.git.checkout(branchName);

      return {
        success: true,
        branch: branchName,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to checkout branch",
      };
    }
  }

  /**
   * Get current branch and file status
   */
  async status(): Promise<StatusResultData> {
    try {
      const status: StatusResult = await this.git.status();

      const files: FileStatus[] = [
        ...status.modified.map((path) => ({
          path,
          status: "modified" as const,
        })),
        ...status.created.map((path) => ({ path, status: "added" as const })),
        ...status.deleted.map((path) => ({ path, status: "deleted" as const })),
        ...status.not_added.map((path) => ({
          path,
          status: "untracked" as const,
        })),
        ...status.renamed.map((item) => ({
          path: typeof item === "string" ? item : item.to,
          status: "renamed" as const,
        })),
      ];

      return {
        success: true,
        branch: status.current || "unknown",
        isClean: status.isClean(),
        files,
        ahead: status.ahead,
        behind: status.behind,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to get status",
      };
    }
  }

  /**
   * Get all branches
   */
  async getBranches(): Promise<{
    success: boolean;
    branches?: string[];
    current?: string;
    error?: string;
  }> {
    try {
      const branchSummary = await this.git.branchLocal();

      return {
        success: true,
        branches: branchSummary.all,
        current: branchSummary.current,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to get branches",
      };
    }
  }

  /**
   * Merge a branch into the current branch
   */
  async merge(branchName: string): Promise<GitResult & { merged?: boolean }> {
    try {
      await this.git.merge([branchName]);

      return {
        success: true,
        merged: true,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to merge branch",
      };
    }
  }

  // ==========================================================================
  // Helper Methods
  // ==========================================================================

  /**
   * Get the current branch name
   */
  private async getCurrentBranch(): Promise<string> {
    try {
      const status = await this.git.status();
      return status.current || "unknown";
    } catch {
      return "unknown";
    }
  }

  /**
   * Get the base directory
   */
  getBaseDir(): string {
    return this.baseDir;
  }

  /**
   * Set a new base directory
   */
  setBaseDir(baseDir: string): void {
    this.baseDir = baseDir;
    this.git = simpleGit({
      baseDir: this.baseDir,
      binary: "git",
      maxConcurrentProcesses: 6,
      trimmed: true,
    });
  }
}

// ============================================================================
// Default Export - Singleton Instance
// ============================================================================

export const gitServer = new GitMCP();
