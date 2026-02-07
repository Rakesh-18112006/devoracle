import { Pool, PoolConfig, QueryResult } from "pg";

// ============================================================================
// Types
// ============================================================================

export interface DatabaseResult {
  success: boolean;
  error?: string;
}

export interface QueryResultData extends DatabaseResult {
  rows?: Record<string, unknown>[];
  rowCount?: number;
}

export interface ColumnDefinition {
  name: string;
  type: string;
  nullable?: boolean;
  primaryKey?: boolean;
  defaultValue?: string;
}

export interface TableColumn {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey: boolean;
}

export interface TableSchema {
  name: string;
  columns: TableColumn[];
}

export interface SchemaResult extends DatabaseResult {
  tables?: TableSchema[];
}

export interface CreateTableResult extends DatabaseResult {
  tableName?: string;
}

// ============================================================================
// DatabaseMCP Class
// ============================================================================

export class DatabaseMCP {
  private pool: Pool | null = null;
  private connectionString: string;

  constructor(connectionString?: string) {
    this.connectionString = connectionString || process.env.DATABASE_URL || "";
  }

  // ==========================================================================
  // Connection Management
  // ==========================================================================

  /**
   * Initialize the connection pool
   */
  private getPool(): Pool {
    if (!this.pool) {
      if (!this.connectionString) {
        throw new Error(
          "Database connection string not provided. Set DATABASE_URL environment variable or pass connectionString to constructor.",
        );
      }

      const config: PoolConfig = {
        connectionString: this.connectionString,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      };

      this.pool = new Pool(config);

      // Handle pool errors
      this.pool.on("error", (err) => {
        console.error("Unexpected error on idle client", err);
      });
    }

    return this.pool;
  }

  /**
   * Check if connected to database
   */
  async isConnected(): Promise<boolean> {
    try {
      const pool = this.getPool();
      const client = await pool.connect();
      client.release();
      return true;
    } catch {
      return false;
    }
  }

  // ==========================================================================
  // Query Methods
  // ==========================================================================

  /**
   * Execute a SQL query with optional parameters
   */
  async query(
    sql: string,
    params?: (string | number | boolean | null)[],
  ): Promise<QueryResultData> {
    try {
      const pool = this.getPool();
      const result: QueryResult = await pool.query(sql, params);

      return {
        success: true,
        rows: result.rows,
        rowCount: result.rowCount ?? 0,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Query failed",
      };
    }
  }

  /**
   * Get database schema - all tables and their columns
   */
  async getSchema(): Promise<SchemaResult> {
    try {
      const pool = this.getPool();

      // Get all tables in public schema
      const tablesQuery = `
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
          AND table_type = 'BASE TABLE'
        ORDER BY table_name;
      `;

      const tablesResult = await pool.query(tablesQuery);
      const tables: TableSchema[] = [];

      // Get columns for each table
      for (const tableRow of tablesResult.rows) {
        const tableName = tableRow.table_name;

        const columnsQuery = `
          SELECT 
            c.column_name,
            c.data_type,
            c.is_nullable,
            CASE 
              WHEN tc.constraint_type = 'PRIMARY KEY' THEN true 
              ELSE false 
            END as is_primary_key
          FROM information_schema.columns c
          LEFT JOIN information_schema.key_column_usage kcu
            ON c.table_name = kcu.table_name 
            AND c.column_name = kcu.column_name
            AND c.table_schema = kcu.table_schema
          LEFT JOIN information_schema.table_constraints tc
            ON kcu.constraint_name = tc.constraint_name
            AND tc.constraint_type = 'PRIMARY KEY'
          WHERE c.table_schema = 'public'
            AND c.table_name = $1
          ORDER BY c.ordinal_position;
        `;

        const columnsResult = await pool.query(columnsQuery, [tableName]);

        const columns: TableColumn[] = columnsResult.rows.map((col) => ({
          name: col.column_name,
          type: col.data_type,
          nullable: col.is_nullable === "YES",
          primaryKey: col.is_primary_key === true,
        }));

        tables.push({
          name: tableName,
          columns,
        });
      }

      return {
        success: true,
        tables,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to get schema",
      };
    }
  }

  /**
   * Create a new table with the specified columns
   */
  async createTable(
    tableName: string,
    columns: ColumnDefinition[],
  ): Promise<CreateTableResult> {
    try {
      // Validate table name (basic SQL injection prevention)
      if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(tableName)) {
        return {
          success: false,
          error:
            "Invalid table name. Use only letters, numbers, and underscores.",
        };
      }

      // Build column definitions
      const columnDefs = columns.map((col) => {
        // Validate column name
        if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(col.name)) {
          throw new Error(`Invalid column name: ${col.name}`);
        }

        let def = `"${col.name}" ${col.type}`;

        if (col.primaryKey) {
          def += " PRIMARY KEY";
        }

        if (col.nullable === false && !col.primaryKey) {
          def += " NOT NULL";
        }

        if (col.defaultValue !== undefined) {
          def += ` DEFAULT ${col.defaultValue}`;
        }

        return def;
      });

      const sql = `CREATE TABLE IF NOT EXISTS "${tableName}" (\n  ${columnDefs.join(",\n  ")}\n);`;

      const pool = this.getPool();
      await pool.query(sql);

      return {
        success: true,
        tableName,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to create table",
      };
    }
  }

  /**
   * Drop a table
   */
  async dropTable(tableName: string): Promise<DatabaseResult> {
    try {
      // Validate table name
      if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(tableName)) {
        return {
          success: false,
          error: "Invalid table name",
        };
      }

      const pool = this.getPool();
      await pool.query(`DROP TABLE IF EXISTS "${tableName}" CASCADE;`);

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to drop table",
      };
    }
  }

  /**
   * Close the database connection pool
   */
  async close(): Promise<DatabaseResult> {
    try {
      if (this.pool) {
        await this.pool.end();
        this.pool = null;
      }

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to close connection",
      };
    }
  }

  // ==========================================================================
  // Helper Methods
  // ==========================================================================

  /**
   * Get the connection string (masked for security)
   */
  getConnectionInfo(): string {
    if (!this.connectionString) {
      return "Not configured";
    }

    // Mask password in connection string
    try {
      const url = new URL(this.connectionString);
      if (url.password) {
        url.password = "****";
      }
      return url.toString();
    } catch {
      return "Invalid connection string format";
    }
  }

  /**
   * Set a new connection string
   */
  setConnectionString(connectionString: string): void {
    // Close existing pool if any
    if (this.pool) {
      this.pool.end().catch(console.error);
      this.pool = null;
    }
    this.connectionString = connectionString;
  }
}

// ============================================================================
// Default Export - Singleton Instance
// ============================================================================

export const databaseServer = new DatabaseMCP();
