/**
 * Task Relations Tool
 * Handles task relation operations: relate, unrelate, relations
 * Replaces monolithic tasks tool with focused individual tool
 */
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AuthManager } from '../auth/AuthManager';
import type { VikunjaClientFactory } from '../client/VikunjaClientFactory';
/**
 * Register task relations tool
 */
export declare function registerTaskRelationsTool(server: McpServer, authManager: AuthManager, clientFactory?: VikunjaClientFactory): void;
//# sourceMappingURL=task-relations.d.ts.map