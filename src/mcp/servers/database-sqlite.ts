// ============================================================================
// SQLite Database MCP Server (No external database required!)
// ============================================================================

import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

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
// SQLiteMCP Class
// ============================================================================

export class DatabaseMCP {
  private db: Database.Database | null = null;
  private dbPath: string;

  constructor(dbPath?: string) {
    // Default to a file in the project root
    this.dbPath = dbPath || path.join(process.cwd(), "data", "devoracle.db");
  }

  // ==========================================================================
  // Connection Management
  // ==========================================================================

  private getDb(): Database.Database {
    if (!this.db) {
      // Ensure data directory exists
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      this.db = new Database(this.dbPath);
      this.db.pragma("journal_mode = WAL");

      // Create sample tables if database is empty
      this.initializeSampleData();
    }
    return this.db;
  }

  /**
   * Initialize sample data for demo purposes
   */
  private initializeSampleData(): void {
    const db = this.db!;

    // Check if tables already exist
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table'")
      .all();
    if (tables.length > 0) return;

    // Create sample tables
    db.exec(`
      -- Users table
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Projects table
      CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        owner_id INTEGER REFERENCES users(id),
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Tasks table
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        project_id INTEGER REFERENCES projects(id),
        assigned_to INTEGER REFERENCES users(id),
        priority TEXT DEFAULT 'medium',
        status TEXT DEFAULT 'todo',
        due_date DATE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Comments table
      CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        task_id INTEGER REFERENCES tasks(id),
        user_id INTEGER REFERENCES users(id),
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Insert sample data
      INSERT INTO users (email, name, role) VALUES 
        ('admin@devoracle.dev', 'Admin User', 'admin'),
        ('john@example.com', 'John Doe', 'developer'),
        ('jane@example.com', 'Jane Smith', 'designer');

      INSERT INTO projects (name, description, owner_id, status) VALUES 
        ('DevOracle', 'AI Development Assistant', 1, 'active'),
        ('Website Redesign', 'Company website refresh', 2, 'active');

      INSERT INTO tasks (title, description, project_id, assigned_to, priority, status) VALUES 
        ('Setup Tambo integration', 'Integrate Tambo AI SDK', 1, 2, 'high', 'done'),
        ('Create UI components', 'Build generative UI components', 1, 2, 'high', 'in_progress'),
        ('Design new homepage', 'Create mockups for homepage', 2, 3, 'medium', 'todo');
    `);

    console.log("[DatabaseMCP] Initialized sample database");
  }

  /**
   * Check if connected to database
   */
  async isConnected(): Promise<boolean> {
    try {
      this.getDb();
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
      const db = this.getDb();
      const sqlLower = sql.trim().toLowerCase();

      // Check if it's a SELECT query
      if (sqlLower.startsWith("select")) {
        const stmt = db.prepare(sql);
        const rows = params ? stmt.all(...params) : stmt.all();
        return {
          success: true,
          rows: rows as Record<string, unknown>[],
          rowCount: rows.length,
        };
      } else {
        // INSERT, UPDATE, DELETE
        const stmt = db.prepare(sql);
        const result = params ? stmt.run(...params) : stmt.run();
        return {
          success: true,
          rows: [],
          rowCount: result.changes,
        };
      }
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
      const db = this.getDb();

      // Get all tables
      const tablesStmt = db.prepare(`
        SELECT name FROM sqlite_master 
        WHERE type='table' AND name NOT LIKE 'sqlite_%'
        ORDER BY name
      `);
      const tableRows = tablesStmt.all() as { name: string }[];

      const tables: TableSchema[] = [];

      for (const tableRow of tableRows) {
        const tableName = tableRow.name;

        // Get columns for this table
        const columnsStmt = db.prepare(`PRAGMA table_info('${tableName}')`);
        const columnRows = columnsStmt.all() as {
          name: string;
          type: string;
          notnull: number;
          pk: number;
        }[];

        const columns: TableColumn[] = columnRows.map((col) => ({
          name: col.name,
          type: col.type || "TEXT",
          nullable: col.notnull === 0,
          primaryKey: col.pk === 1,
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
   * Create a new table
   */
  async createTable(
    tableName: string,
    columns: ColumnDefinition[],
  ): Promise<CreateTableResult> {
    try {
      const db = this.getDb();

      // Build column definitions
      const columnDefs = columns
        .map((col) => {
          let def = `${col.name} ${col.type}`;
          if (col.primaryKey) def += " PRIMARY KEY";
          if (!col.nullable) def += " NOT NULL";
          if (col.defaultValue !== undefined)
            def += ` DEFAULT ${col.defaultValue}`;
          return def;
        })
        .join(", ");

      const sql = `CREATE TABLE IF NOT EXISTS ${tableName} (${columnDefs})`;
      db.exec(sql);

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
   * Close the database connection
   */
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

export default DatabaseMCP;
