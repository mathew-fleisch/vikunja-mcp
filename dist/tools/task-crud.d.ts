/**
 * Individual Task CRUD Tool
 * Handles basic task operations: create, get, update, delete, list
 * Replaces monolithic tasks tool with focused individual tool
 */
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AuthManager } from '../auth/AuthManager';
import type { VikunjaClientFactory } from '../client/VikunjaClientFactory';
/**
 * Register individual task CRUD tool
 */
export declare function registerTaskCrudTool(server: McpServer, authManager: AuthManager, clientFactory?: VikunjaClientFactory): void;
//# sourceMappingURL=task-crud.d.ts.map