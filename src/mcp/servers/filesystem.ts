import * as fs from "fs/promises";
import * as path from "path";

// ============================================================================
// Types
// ============================================================================

export interface FileNode {
  name: string;
  type: "file" | "folder";
  path: string;
  children?: FileNode[];
}

export interface FileResult {
  success: boolean;
  error?: string;
}

export interface ReadFileResult extends FileResult {
  content?: string;
}

export interface ListFilesResult extends FileResult {
  files?: FileNode[];
}

export interface CreateFileResult extends FileResult {
  filepath?: string;
}

export interface DeleteFileResult extends FileResult {
  filepath?: string;
}

export interface UpdateFileResult extends FileResult {
  filepath?: string;
}

// ============================================================================
// FileSystemMCP Class
// ============================================================================

export class FileSystemMCP {
  private workDir: string;

  constructor(workDir: string = process.cwd()) {
    this.workDir = workDir;
  }

  // ==========================================================================
  // Helper Methods
  // ==========================================================================

  /**
   * Resolves a filepath relative to the working directory
   */
  private resolvePath(filepath: string): string {
    return path.join(this.workDir, filepath);
  }

  /**
   * Checks if a path exists
   */
  private async pathExists(filepath: string): Promise<boolean> {
    try {
      await fs.access(filepath);
      return true;
    } catch {
      return false;
    }
  }

  // ==========================================================================
  // Public Methods
  // ==========================================================================

  /**
   * Creates a file with the given content
   * Creates parent directories if they don't exist
   */
  async createFile(
    filepath: string,
    content: string,
  ): Promise<CreateFileResult> {
    try {
      const fullPath = this.resolvePath(filepath);
      const dirPath = path.dirname(fullPath);

      // Create parent directories if they don't exist
      await fs.mkdir(dirPath, { recursive: true });

      // Write the file
      await fs.writeFile(fullPath, content, "utf-8");

      return {
        success: true,
        filepath: fullPath,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  /**
   * Reads the content of a file
   */
  async readFile(filepath: string): Promise<ReadFileResult> {
    try {
      const fullPath = this.resolvePath(filepath);

      // Check if file exists
      if (!(await this.pathExists(fullPath))) {
        return {
          success: false,
          error: `File not found: ${filepath}`,
        };
      }

      // Read the file
      const content = await fs.readFile(fullPath, "utf-8");

      return {
        success: true,
        content,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  /**
   * Recursively lists files and folders in a directory
   * Returns a tree structure
   */
  async listFiles(dirpath: string = "."): Promise<ListFilesResult> {
    try {
      const fullPath = this.resolvePath(dirpath);

      // Check if directory exists
      if (!(await this.pathExists(fullPath))) {
        return {
          success: false,
          error: `Directory not found: ${dirpath}`,
        };
      }

      const files = await this.buildFileTree(fullPath, dirpath);

      return {
        success: true,
        files,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  /**
   * Recursively builds the file tree structure
   */
  private async buildFileTree(
    absolutePath: string,
    relativePath: string,
  ): Promise<FileNode[]> {
    const entries = await fs.readdir(absolutePath, { withFileTypes: true });
    const nodes: FileNode[] = [];

    for (const entry of entries) {
      // Skip hidden files and common ignored directories
      if (entry.name.startsWith(".") || entry.name === "node_modules") {
        continue;
      }

      const entryRelativePath = path.join(relativePath, entry.name);
      const entryAbsolutePath = path.join(absolutePath, entry.name);

      if (entry.isDirectory()) {
        const children = await this.buildFileTree(
          entryAbsolutePath,
          entryRelativePath,
        );

        nodes.push({
          name: entry.name,
          type: "folder",
          path: entryRelativePath,
          children,
        });
      } else {
        nodes.push({
          name: entry.name,
          type: "file",
          path: entryRelativePath,
        });
      }
    }

    // Sort: folders first, then files, alphabetically
    return nodes.sort((a, b) => {
      if (a.type === b.type) {
        return a.name.localeCompare(b.name);
      }
      return a.type === "folder" ? -1 : 1;
    });
  }

  /**
   * Deletes a file
   */
  async deleteFile(filepath: string): Promise<DeleteFileResult> {
    try {
      const fullPath = this.resolvePath(filepath);

      // Check if file exists
      if (!(await this.pathExists(fullPath))) {
        return {
          success: false,
          error: `File not found: ${filepath}`,
        };
      }

      // Delete the file
      await fs.unlink(fullPath);

      return {
        success: true,
        filepath: fullPath,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  /**
   * Updates the content of an existing file
   */
  async updateFile(
    filepath: string,
    content: string,
  ): Promise<UpdateFileResult> {
    try {
      const fullPath = this.resolvePath(filepath);

      // Check if file exists
      if (!(await this.pathExists(fullPath))) {
        return {
          success: false,
          error: `File not found: ${filepath}`,
        };
      }

      // Update the file
      await fs.writeFile(fullPath, content, "utf-8");

      return {
        success: true,
        filepath: fullPath,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  /**
   * Gets the current working directory
   */
  getWorkDir(): string {
    return this.workDir;
  }

  /**
   * Sets a new working directory
   */
  setWorkDir(workDir: string): void {
    this.workDir = workDir;
  }
}

// ============================================================================
// Default Export - Singleton Instance
// ============================================================================

export const filesystemServer = new FileSystemMCP();
