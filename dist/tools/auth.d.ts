/**
 * Authentication Tool
 * Handles authentication operations for Vikunja
 */
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AuthManager } from '../auth/AuthManager';
import type { VikunjaClientFactory } from '../client/VikunjaClientFactory';
export declare function registerAuthTool(server: McpServer, authManager: AuthManager, _clientFactory?: VikunjaClientFactory): void;
//# sourceMappingURL=auth.d.ts.map