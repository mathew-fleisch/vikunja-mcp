/**
 * Tool Registration
 * Registers all Vikunja tools with the MCP server using conditional registration
 *
 * Registration Strategy:
 * - Core tools (auth, tasks): Always registered
 * - Client-dependent tools: Only registered when clientFactory is available
 * - JWT-restricted tools (users, export): Only registered with JWT authentication
 *
 * This approach ensures tool availability matches authentication capabilities
 * and prevents API errors from unsupported token types.
 */
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AuthManager } from '../auth/AuthManager';
import type { VikunjaClientFactory } from '../client/VikunjaClientFactory';
import { registerAuthTool } from './auth';
import { registerTasksTool } from './tasks';
import { registerTaskCrudTool } from './task-crud';
import { registerTaskBulkTool } from './task-bulk';
import { registerTaskAssigneesTool } from './task-assignees';
import { registerTaskCommentsTool } from './task-comments';
import { registerTaskRemindersTool } from './task-reminders';
import { registerTaskLabelsTool } from './task-labels';
import { registerTaskRelationsTool } from './task-relations';
import { registerProjectsTool } from './projects/index';
import { registerLabelsTool } from './labels';
import { registerTeamsTool } from './teams';
import { registerUsersTool } from './users';
import { registerFiltersTool } from './filters';
import { registerTemplatesTool } from './templates';
import { registerWebhooksTool } from './webhooks';
import { registerBatchImportTool } from './batch-import';
import { registerExportTool } from './export';
export { registerAuthTool, registerTasksTool, registerTaskCrudTool, registerTaskBulkTool, registerTaskAssigneesTool, registerTaskCommentsTool, registerTaskRemindersTool, registerTaskLabelsTool, registerTaskRelationsTool, registerProjectsTool, registerLabelsTool, registerTeamsTool, registerUsersTool, registerFiltersTool, registerTemplatesTool, registerWebhooksTool, registerBatchImportTool, registerExportTool, };
export declare function registerTools(server: McpServer, authManager: AuthManager, clientFactory?: VikunjaClientFactory): void;
//# sourceMappingURL=index.d.ts.map