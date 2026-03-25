/**
 * Task Reminders Tool
 * Handles task reminder operations: add-reminder, remove-reminder, list-reminders
 * Replaces monolithic tasks tool with focused individual tool
 */
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AuthManager } from '../auth/AuthManager';
import type { VikunjaClientFactory } from '../client/VikunjaClientFactory';
/**
 * Register task reminders tool
 */
export declare function registerTaskRemindersTool(server: McpServer, authManager: AuthManager, clientFactory?: VikunjaClientFactory): void;
//# sourceMappingURL=task-reminders.d.ts.map