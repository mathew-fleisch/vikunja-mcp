"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerExportTool = exports.registerBatchImportTool = exports.registerWebhooksTool = exports.registerTemplatesTool = exports.registerFiltersTool = exports.registerUsersTool = exports.registerTeamsTool = exports.registerLabelsTool = exports.registerProjectsTool = exports.registerTaskRelationsTool = exports.registerTaskLabelsTool = exports.registerTaskRemindersTool = exports.registerTaskCommentsTool = exports.registerTaskAssigneesTool = exports.registerTaskBulkTool = exports.registerTaskCrudTool = exports.registerTasksTool = exports.registerAuthTool = void 0;
exports.registerTools = registerTools;
const auth_1 = require("./auth");
Object.defineProperty(exports, "registerAuthTool", { enumerable: true, get: function () { return auth_1.registerAuthTool; } });
const tasks_1 = require("./tasks");
Object.defineProperty(exports, "registerTasksTool", { enumerable: true, get: function () { return tasks_1.registerTasksTool; } });
const task_crud_1 = require("./task-crud");
Object.defineProperty(exports, "registerTaskCrudTool", { enumerable: true, get: function () { return task_crud_1.registerTaskCrudTool; } });
const task_bulk_1 = require("./task-bulk");
Object.defineProperty(exports, "registerTaskBulkTool", { enumerable: true, get: function () { return task_bulk_1.registerTaskBulkTool; } });
const task_assignees_1 = require("./task-assignees");
Object.defineProperty(exports, "registerTaskAssigneesTool", { enumerable: true, get: function () { return task_assignees_1.registerTaskAssigneesTool; } });
const task_comments_1 = require("./task-comments");
Object.defineProperty(exports, "registerTaskCommentsTool", { enumerable: true, get: function () { return task_comments_1.registerTaskCommentsTool; } });
const task_reminders_1 = require("./task-reminders");
Object.defineProperty(exports, "registerTaskRemindersTool", { enumerable: true, get: function () { return task_reminders_1.registerTaskRemindersTool; } });
const task_labels_1 = require("./task-labels");
Object.defineProperty(exports, "registerTaskLabelsTool", { enumerable: true, get: function () { return task_labels_1.registerTaskLabelsTool; } });
const task_relations_1 = require("./task-relations");
Object.defineProperty(exports, "registerTaskRelationsTool", { enumerable: true, get: function () { return task_relations_1.registerTaskRelationsTool; } });
const index_1 = require("./projects/index");
Object.defineProperty(exports, "registerProjectsTool", { enumerable: true, get: function () { return index_1.registerProjectsTool; } });
const labels_1 = require("./labels");
Object.defineProperty(exports, "registerLabelsTool", { enumerable: true, get: function () { return labels_1.registerLabelsTool; } });
const teams_1 = require("./teams");
Object.defineProperty(exports, "registerTeamsTool", { enumerable: true, get: function () { return teams_1.registerTeamsTool; } });
const users_1 = require("./users");
Object.defineProperty(exports, "registerUsersTool", { enumerable: true, get: function () { return users_1.registerUsersTool; } });
const filters_1 = require("./filters");
Object.defineProperty(exports, "registerFiltersTool", { enumerable: true, get: function () { return filters_1.registerFiltersTool; } });
const templates_1 = require("./templates");
Object.defineProperty(exports, "registerTemplatesTool", { enumerable: true, get: function () { return templates_1.registerTemplatesTool; } });
const webhooks_1 = require("./webhooks");
Object.defineProperty(exports, "registerWebhooksTool", { enumerable: true, get: function () { return webhooks_1.registerWebhooksTool; } });
const batch_import_1 = require("./batch-import");
Object.defineProperty(exports, "registerBatchImportTool", { enumerable: true, get: function () { return batch_import_1.registerBatchImportTool; } });
const export_1 = require("./export");
Object.defineProperty(exports, "registerExportTool", { enumerable: true, get: function () { return export_1.registerExportTool; } });
function registerTools(server, authManager, clientFactory) {
    // Register tools with conditional availability based on dependencies and authentication
    (0, auth_1.registerAuthTool)(server, authManager);
    // Register the comprehensive tasks tool (expected by tests)
    (0, tasks_1.registerTasksTool)(server, authManager, clientFactory);
    // Register individual task tools for more granular operations
    (0, task_crud_1.registerTaskCrudTool)(server, authManager, clientFactory);
    (0, task_bulk_1.registerTaskBulkTool)(server, authManager, clientFactory);
    (0, task_assignees_1.registerTaskAssigneesTool)(server, authManager, clientFactory);
    (0, task_comments_1.registerTaskCommentsTool)(server, authManager, clientFactory);
    (0, task_reminders_1.registerTaskRemindersTool)(server, authManager, clientFactory);
    (0, task_labels_1.registerTaskLabelsTool)(server, authManager, clientFactory);
    (0, task_relations_1.registerTaskRelationsTool)(server, authManager, clientFactory);
    // Only register tools that require clientFactory if it's available
    if (clientFactory) {
        (0, index_1.registerProjectsTool)(server, authManager, clientFactory);
        (0, labels_1.registerLabelsTool)(server, authManager, clientFactory);
        (0, teams_1.registerTeamsTool)(server, authManager, clientFactory);
        // Register filters tool (needs auth manager for session-scoped storage)
        (0, filters_1.registerFiltersTool)(server, authManager, clientFactory);
        // Register templates tool
        (0, templates_1.registerTemplatesTool)(server, authManager, clientFactory);
        // Register webhooks tool
        (0, webhooks_1.registerWebhooksTool)(server, authManager, clientFactory);
        // Register batch import tool
        (0, batch_import_1.registerBatchImportTool)(server, authManager, clientFactory);
        // Register user and export tools conditionally (preserving backward compatibility)
        // NOTE: The permission infrastructure is available for future migration
        if (authManager.isAuthenticated() && authManager.getAuthType() === 'jwt') {
            (0, users_1.registerUsersTool)(server, authManager, clientFactory);
            (0, export_1.registerExportTool)(server, authManager, clientFactory);
        }
    }
}
//# sourceMappingURL=index.js.map