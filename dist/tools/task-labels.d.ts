/**
 * Task Labels Tool
 * Handles task label operations: apply-label, remove-label, list-labels
 * Replaces monolithic tasks tool with focused individual tool
 */
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AuthManager } from '../auth/AuthManager';
import type { VikunjaClientFactory } from '../client/VikunjaClientFactory';
/**
 * Register task labels tool
 */
export declare function registerTaskLabelsTool(server: McpServer, authManager: AuthManager, clientFactory?: VikunjaClientFactory): void;
//# sourceMappingURL=task-labels.d.ts.map