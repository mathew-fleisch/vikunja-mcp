/**
 * Webhooks Tool
 * Handles webhook operations for Vikunja projects
 */
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AuthManager } from '../auth/AuthManager';
import type { VikunjaClientFactory } from '../client/VikunjaClientFactory';
export declare function clearWebhookEventCache(): void;
export declare function expireWebhookEventCache(): void;
export declare function registerWebhooksTool(server: McpServer, authManager: AuthManager, _clientFactory?: VikunjaClientFactory): void;
//# sourceMappingURL=webhooks.d.ts.map