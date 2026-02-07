import * as fs from "fs/promises";
import * as path from "path";
import { TerminalTool } from "./terminal";

// ============================================================================
// Types
// ============================================================================

export interface PackageManagerResult {
  success: boolean;
  error?: string;
}

export interface InstallResult extends PackageManagerResult {
  packageName?: string;
  version?: string;
  isDev?: boolean;
}

export interface PackageJson {
  name?: string;
  version?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
}

export interface InstalledPackagesResult extends PackageManagerResult {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  totalCount?: number;
}

export interface UpdateResult extends PackageManagerResult {
  packageName?: string;
  output?: string;
}

export interface PackageInfoResult extends PackageManagerResult {
  name?: string;
  version?: string;
  description?: string;
  latest?: string;
}

// ============================================================================
// PackageManagerTool Class
// ============================================================================

export class PackageManagerTool {
  private terminal: TerminalTool;
  private defaultCwd: string;

  constructor(cwd?: string) {
    this.terminal = new TerminalTool({ cwd });
    this.defaultCwd = cwd || process.cwd();
  }

  // ==========================================================================
  // Installation Methods
  // ==========================================================================

  /**
   * Install a package using npm
   */
  async installPackage(
    packageName: string,
    dev: boolean = false,
    cwd?: string,
  ): Promise<InstallResult> {
    try {
      const devFlag = dev ? "--save-dev" : "--save";
      const command = `install ${packageName} ${devFlag}`;
      const result = await this.terminal.runNpm(
        command,
        cwd || this.defaultCwd,
      );

      if (result.success) {
        return {
          success: true,
          packageName,
          isDev: dev,
        };
      }

      return {
        success: false,
        error: result.error || "Failed to install package",
        packageName,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
        packageName,
      };
    }
  }

  /**
   * Install multiple packages at once
   */
  async installPackages(
    packages: string[],
    dev: boolean = false,
    cwd?: string,
  ): Promise<InstallResult> {
    try {
      const devFlag = dev ? "--save-dev" : "--save";
      const packageList = packages.join(" ");
      const command = `install ${packageList} ${devFlag}`;
      const result = await this.terminal.runNpm(
        command,
        cwd || this.defaultCwd,
      );

      if (result.success) {
        return {
          success: true,
          packageName: packageList,
          isDev: dev,
        };
      }

      return {
        success: false,
        error: result.error || "Failed to install packages",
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
   * Uninstall a package
   */
  async uninstallPackage(
    packageName: string,
    cwd?: string,
  ): Promise<PackageManagerResult> {
    try {
      const result = await this.terminal.runNpm(
        `uninstall ${packageName}`,
        cwd || this.defaultCwd,
      );

      return {
        success: result.success,
        error: result.success ? undefined : result.error,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  // ==========================================================================
  // Package Info Methods
  // ==========================================================================

  /**
   * Get installed packages from package.json
   */
  async getInstalledPackages(cwd?: string): Promise<InstalledPackagesResult> {
    try {
      const workingDir = cwd || this.defaultCwd;
      const packageJsonPath = path.join(workingDir, "package.json");

      // Check if package.json exists
      try {
        await fs.access(packageJsonPath);
      } catch {
        return {
          success: false,
          error: "package.json not found in the specified directory",
        };
      }

      // Read and parse package.json
      const content = await fs.readFile(packageJsonPath, "utf-8");
      const packageJson = this.parsePackageJson(content);

      if (!packageJson) {
        return {
          success: false,
          error: "Failed to parse package.json",
        };
      }

      const dependencies = packageJson.dependencies || {};
      const devDependencies = packageJson.devDependencies || {};
      const totalCount =
        Object.keys(dependencies).length + Object.keys(devDependencies).length;

      return {
        success: true,
        dependencies,
        devDependencies,
        totalCount,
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
   * Get information about a specific package
   */
  async getPackageInfo(packageName: string): Promise<PackageInfoResult> {
    try {
      const result = await this.terminal.runNpm(`view ${packageName} --json`);

      if (result.success && result.output) {
        const info = JSON.parse(result.output);
        return {
          success: true,
          name: info.name,
          version: info.version,
          description: info.description,
          latest: info["dist-tags"]?.latest || info.version,
        };
      }

      return {
        success: false,
        error: result.error || "Package not found",
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  // ==========================================================================
  // Update Methods
  // ==========================================================================

  /**
   * Update a specific package
   */
  async updatePackage(
    packageName: string,
    cwd?: string,
  ): Promise<UpdateResult> {
    try {
      const result = await this.terminal.runNpm(
        `update ${packageName}`,
        cwd || this.defaultCwd,
      );

      return {
        success: result.success,
        packageName,
        output: result.output,
        error: result.success ? undefined : result.error,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
        packageName,
      };
    }
  }

  /**
   * Update all packages
   */
  async updateAllPackages(cwd?: string): Promise<UpdateResult> {
    try {
      const result = await this.terminal.runNpm(
        "update",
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
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  /**
   * Check for outdated packages
   */
  async checkOutdated(
    cwd?: string,
  ): Promise<
    PackageManagerResult & {
      outdated?: Record<
        string,
        { current: string; wanted: string; latest: string }
      >;
    }
  > {
    try {
      const result = await this.terminal.runNpm(
        "outdated --json",
        cwd || this.defaultCwd,
      );

      // npm outdated returns exit code 1 if there are outdated packages
      if (result.output) {
        try {
          const outdated = JSON.parse(result.output);
          return {
            success: true,
            outdated,
          };
        } catch {
          return {
            success: true,
            outdated: {},
          };
        }
      }

      return {
        success: true,
        outdated: {},
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  // ==========================================================================
  // Utility Methods
  // ==========================================================================

  /**
   * Initialize a new package.json
   */
  async init(cwd?: string): Promise<PackageManagerResult> {
    try {
      const result = await this.terminal.runNpm(
        "init -y",
        cwd || this.defaultCwd,
      );
      return {
        success: result.success,
        error: result.success ? undefined : result.error,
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
   * Run npm audit
   */
  async audit(
    cwd?: string,
  ): Promise<PackageManagerResult & { vulnerabilities?: unknown }> {
    try {
      const result = await this.terminal.runNpm(
        "audit --json",
        cwd || this.defaultCwd,
      );

      if (result.output) {
        try {
          const auditResult = JSON.parse(result.output);
          return {
            success: true,
            vulnerabilities: auditResult.vulnerabilities,
          };
        } catch {
          return {
            success: true,
          };
        }
      }

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  // ==========================================================================
  // Helper Methods
  // ==========================================================================

  /**
   * Safely parse package.json content
   */
  private parsePackageJson(content: string): PackageJson | null {
    try {
      return JSON.parse(content) as PackageJson;
    } catch {
      return null;
    }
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

export const packageManagerTool = new PackageManagerTool();
