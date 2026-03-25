/**
 * Task Bulk Operations Tool
 * Handles bulk task operations: bulk-create, bulk-update, bulk-delete
 * Replaces monolithic tasks tool with focused individual tool
 */
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AuthManager } from '../auth/AuthManager';
import type { VikunjaClientFactory } from '../client/VikunjaClientFactory';
/**
 * Register task bulk operations tool
 */
export declare function registerTaskBulkTool(server: McpServer, authManager: AuthManager, clientFactory?: VikunjaClientFactory): void;
//# sourceMappingURL=task-bulk.d.ts.map