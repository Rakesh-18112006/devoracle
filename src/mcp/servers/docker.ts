import Docker from "dockerode";

// ============================================================================
// Types
// ============================================================================

export interface DockerResult {
  success: boolean;
  error?: string;
}

export interface ContainerInfo {
  id: string;
  name: string;
  image: string;
  state: string;
  status: string;
  ports: string[];
  created: number;
}

export interface ListContainersResult extends DockerResult {
  containers?: ContainerInfo[];
}

export interface BuildImageResult extends DockerResult {
  imageId?: string;
  tag?: string;
}

export interface RunContainerResult extends DockerResult {
  containerId?: string;
  name?: string;
}

export interface StopContainerResult extends DockerResult {
  containerId?: string;
}

export interface ContainerLogsResult extends DockerResult {
  logs?: string;
}

export interface ContainerRunOptions {
  name?: string;
  env?: string[];
  ports?: Record<string, string>; // { "3000/tcp": "3000" }
  volumes?: Record<string, string>; // { "/host/path": "/container/path" }
  detach?: boolean;
  remove?: boolean;
}

// ============================================================================
// DockerMCP Class
// ============================================================================

export class DockerMCP {
  private docker: Docker;

  constructor(socketPath?: string) {
    this.docker = new Docker(
      socketPath ? { socketPath } : { socketPath: "/var/run/docker.sock" },
    );
  }

  // ==========================================================================
  // Connection Check
  // ==========================================================================

  /**
   * Check if Docker daemon is running
   */
  async isConnected(): Promise<boolean> {
    try {
      await this.docker.ping();
      return true;
    } catch {
      return false;
    }
  }

  // ==========================================================================
  // Container Methods
  // ==========================================================================

  /**
   * List all containers (running and stopped)
   */
  async listContainers(all: boolean = true): Promise<ListContainersResult> {
    try {
      const containers = await this.docker.listContainers({ all });

      const containerInfos: ContainerInfo[] = containers.map((container) => ({
        id: container.Id.slice(0, 12),
        name: container.Names[0]?.replace(/^\//, "") || "unnamed",
        image: container.Image,
        state: container.State,
        status: container.Status,
        ports: container.Ports.map(
          (p) => `${p.PrivatePort}${p.PublicPort ? `:${p.PublicPort}` : ""}`,
        ),
        created: container.Created,
      }));

      return {
        success: true,
        containers: containerInfos,
      };
    } catch (error) {
      return {
        success: false,
        error: this.formatError(error),
      };
    }
  }

  /**
   * Build a Docker image from a Dockerfile
   */
  async buildImage(
    dockerfilePath: string,
    tag: string,
  ): Promise<BuildImageResult> {
    try {
      const stream = await this.docker.buildImage(
        {
          context: dockerfilePath,
          src: ["Dockerfile"],
        },
        { t: tag },
      );

      // Wait for build to complete
      await new Promise<void>((resolve, reject) => {
        this.docker.modem.followProgress(stream, (err: Error | null) => {
          if (err) reject(err);
          else resolve();
        });
      });

      return {
        success: true,
        tag,
      };
    } catch (error) {
      return {
        success: false,
        error: this.formatError(error),
      };
    }
  }

  /**
   * Run a container from an image
   */
  async runContainer(
    image: string,
    options: ContainerRunOptions = {},
  ): Promise<RunContainerResult> {
    try {
      // Build port bindings
      const portBindings: Record<string, { HostPort: string }[]> = {};
      const exposedPorts: Record<string, object> = {};

      if (options.ports) {
        for (const [containerPort, hostPort] of Object.entries(options.ports)) {
          exposedPorts[containerPort] = {};
          portBindings[containerPort] = [{ HostPort: hostPort }];
        }
      }

      // Build volume bindings
      const binds: string[] = [];
      if (options.volumes) {
        for (const [hostPath, containerPath] of Object.entries(
          options.volumes,
        )) {
          binds.push(`${hostPath}:${containerPath}`);
        }
      }

      // Create container
      const container = await this.docker.createContainer({
        Image: image,
        name: options.name,
        Env: options.env,
        ExposedPorts: exposedPorts,
        HostConfig: {
          PortBindings: portBindings,
          Binds: binds,
          AutoRemove: options.remove || false,
        },
      });

      // Start container
      await container.start();

      const info = await container.inspect();

      return {
        success: true,
        containerId: info.Id.slice(0, 12),
        name: info.Name.replace(/^\//, ""),
      };
    } catch (error) {
      return {
        success: false,
        error: this.formatError(error),
      };
    }
  }

  /**
   * Stop a running container
   */
  async stopContainer(containerId: string): Promise<StopContainerResult> {
    try {
      const container = this.docker.getContainer(containerId);
      await container.stop();

      return {
        success: true,
        containerId,
      };
    } catch (error) {
      return {
        success: false,
        error: this.formatError(error),
      };
    }
  }

  /**
   * Get logs from a container
   */
  async getContainerLogs(
    containerId: string,
    tail: number = 100,
  ): Promise<ContainerLogsResult> {
    try {
      const container = this.docker.getContainer(containerId);
      const logs = await container.logs({
        stdout: true,
        stderr: true,
        tail,
        timestamps: true,
      });

      // Convert buffer to string
      const logsString = logs.toString("utf-8");

      return {
        success: true,
        logs: logsString,
      };
    } catch (error) {
      return {
        success: false,
        error: this.formatError(error),
      };
    }
  }

  /**
   * Remove a container
   */
  async removeContainer(
    containerId: string,
    force: boolean = false,
  ): Promise<DockerResult> {
    try {
      const container = this.docker.getContainer(containerId);
      await container.remove({ force });

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: this.formatError(error),
      };
    }
  }

  // ==========================================================================
  // Image Methods
  // ==========================================================================

  /**
   * List all images
   */
  async listImages(): Promise<
    DockerResult & { images?: { id: string; tags: string[]; size: number }[] }
  > {
    try {
      const images = await this.docker.listImages();

      return {
        success: true,
        images: images.map((img) => ({
          id: img.Id.replace("sha256:", "").slice(0, 12),
          tags: img.RepoTags || [],
          size: img.Size,
        })),
      };
    } catch (error) {
      return {
        success: false,
        error: this.formatError(error),
      };
    }
  }

  /**
   * Pull an image from registry
   */
  async pullImage(
    imageName: string,
  ): Promise<DockerResult & { image?: string }> {
    try {
      const stream = await this.docker.pull(imageName);

      // Wait for pull to complete
      await new Promise<void>((resolve, reject) => {
        this.docker.modem.followProgress(stream, (err: Error | null) => {
          if (err) reject(err);
          else resolve();
        });
      });

      return {
        success: true,
        image: imageName,
      };
    } catch (error) {
      return {
        success: false,
        error: this.formatError(error),
      };
    }
  }

  // ==========================================================================
  // Helper Methods
  // ==========================================================================

  /**
   * Format error message
   */
  private formatError(error: unknown): string {
    if (error instanceof Error) {
      // Check for Docker daemon connection errors
      if (
        error.message.includes("ENOENT") ||
        error.message.includes("ECONNREFUSED")
      ) {
        return "Docker daemon is not running. Please start Docker and try again.";
      }
      return error.message;
    }
    return "Unknown Docker error occurred";
  }
}

// ============================================================================
// Default Export - Singleton Instance
// ============================================================================

export const dockerServer = new DockerMCP();
