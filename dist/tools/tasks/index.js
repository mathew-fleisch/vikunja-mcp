"use strict";
/**
 * Tasks Tool
 * Handles task operations for Vikunja
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTasksTool = registerTasksTool;
const zod_1 = require("zod");
const types_1 = require("../../types");
const client_1 = require("../../client");
const logger_1 = require("../../utils/logger");
const storage_1 = require("../../storage");
const tasks_relations_1 = require("../tasks-relations");
const filtering_1 = require("./filtering");
const error_handler_1 = require("../../utils/error-handler");
const response_factory_1 = require("../../utils/response-factory");
// Import all operation handlers
const crud_1 = require("./crud");
const bulk_operations_1 = require("./bulk-operations");
const assignees_1 = require("./assignees");
const comments_1 = require("./comments");
const reminders_1 = require("./reminders");
const labels_1 = require("./labels");
/**
 * Get session-scoped storage instance
 */
async function getSessionStorage(authManager) {
    const session = authManager.getSession();
    const sessionId = session.apiToken ? `${session.apiUrl}:${session.apiToken.substring(0, 8)}` : 'anonymous';
    return storage_1.storageManager.getStorage(sessionId, session.userId, session.apiUrl);
}
/**
 * List tasks with optional filtering
 */
async function listTasks(args, storage) {
    try {
        // Execute the complete filtering workflow using the orchestrator
        const filteringResult = await filtering_1.TaskFilteringOrchestrator.executeTaskFiltering(args, storage);
        // Determine filtering method message
        let filteringMessage = '';
        if (args.filter) {
            if (filteringResult.metadata?.serverSideFilteringUsed) {
                filteringMessage = ' (filtered server-side)';
            }
            else if (filteringResult.metadata?.serverSideFilteringAttempted) {
                filteringMessage = ' (filtered client-side - server-side fallback)';
            }
            else {
                filteringMessage = ' (filtered client-side)';
            }
        }
        const taskCount = filteringResult.tasks?.length || 0;
        const response = (0, crud_1.createTaskResponse)('list-tasks', `Found ${taskCount} tasks${filteringMessage}`, { tasks: filteringResult.tasks || [] }, {
            timestamp: new Date().toISOString(),
            count: taskCount,
            ...(filteringResult.metadata || {}),
        }, undefined, // verbosity (ignored - using standard AORP)
        undefined, // useOptimizedFormat (ignored - using standard AORP)
        undefined, // useAorp (ignored - always using AORP)
        undefined, // aorpConfig (using auto-generated)
        args.sessionId);
        logger_1.logger.debug('Tasks tool response', { subcommand: 'list', itemCount: taskCount });
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(response.response),
                },
            ],
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        // Log the full error for debugging filter issues
        logger_1.logger.error('Task list error:', {
            error: error instanceof Error ? error.message : String(error),
            filter: args.filter,
            filterId: args.filterId,
        });
        throw (0, error_handler_1.handleFetchError)(error, 'list tasks');
    }
}
/**
 * Handle file attachments (not supported)
 */
function handleAttach() {
    // Attachment handling would require file upload capabilities
    // which are not available in the current MCP context
    throw new types_1.MCPError(types_1.ErrorCode.NOT_IMPLEMENTED, 'File attachments are not supported in the current MCP context');
}
function registerTasksTool(server, authManager, clientFactory) {
    server.tool('vikunja_tasks', 'Manage tasks with comprehensive operations (create, update, delete, list, assign, attach files, comment, bulk operations)', {
        subcommand: zod_1.z.enum([
            'create',
            'get',
            'update',
            'delete',
            'list',
            'assign',
            'unassign',
            'list-assignees',
            'attach',
            'comment',
            'bulk-create',
            'bulk-update',
            'bulk-delete',
            'relate',
            'unrelate',
            'relations',
            'add-reminder',
            'remove-reminder',
            'list-reminders',
            'apply-label',
            'remove-label',
            'list-labels',
        ]),
        // Task creation/update fields
        title: zod_1.z.string().optional(),
        description: zod_1.z.string().optional(),
        projectId: zod_1.z.number().optional(),
        dueDate: zod_1.z.string().optional(),
        priority: zod_1.z.number().min(0).max(5).optional(),
        labels: zod_1.z.array(zod_1.z.number()).optional(),
        assignees: zod_1.z.array(zod_1.z.number()).optional(),
        // Recurring task fields
        repeatAfter: zod_1.z.number().min(0).optional(),
        repeatMode: zod_1.z.enum(['day', 'week', 'month', 'year']).optional(),
        // Query fields
        id: zod_1.z.number().optional(),
        filter: zod_1.z.string().optional(),
        filterId: zod_1.z.string().optional(),
        page: zod_1.z.number().optional(),
        perPage: zod_1.z.number().optional(),
        sort: zod_1.z.string().optional(),
        search: zod_1.z.string().optional(),
        // List specific filters
        allProjects: zod_1.z.boolean().optional(),
        done: zod_1.z.boolean().optional(),
        // Comment fields
        comment: zod_1.z.string().optional(),
        commentId: zod_1.z.number().optional(),
        // Bulk operation fields
        taskIds: zod_1.z.array(zod_1.z.number()).optional(),
        field: zod_1.z.string().optional(),
        value: zod_1.z.unknown().optional(),
        tasks: zod_1.z
            .array(zod_1.z.object({
            title: zod_1.z.string(),
            description: zod_1.z.string().optional(),
            dueDate: zod_1.z.string().optional(),
            priority: zod_1.z.number().min(0).max(5).optional(),
            labels: zod_1.z.array(zod_1.z.number()).optional(),
            assignees: zod_1.z.array(zod_1.z.number()).optional(),
            repeatAfter: zod_1.z.number().min(0).optional(),
            repeatMode: zod_1.z.enum(['day', 'week', 'month', 'year']).optional(),
        }))
            .optional(),
        // Reminder fields
        reminderDate: zod_1.z.string().optional(),
        reminderId: zod_1.z.number().optional(),
        // Add relation schema
        ...tasks_relations_1.relationSchema,
        // Session ID for AORP response tracking
        sessionId: zod_1.z.string().optional(),
    }, async (args) => {
        try {
            logger_1.logger.debug('Executing tasks tool', { subcommand: args.subcommand, args });
            // Check authentication with enhanced error message
            if (!authManager.isAuthenticated()) {
                throw (0, error_handler_1.createAuthRequiredError)('access task management features');
            }
            // Set the client factory for this request if provided
            if (clientFactory) {
                await (0, client_1.setGlobalClientFactory)(clientFactory);
            }
            // Test client connection
            await (0, client_1.getClientFromContext)();
            switch (args.subcommand) {
                case 'list': {
                    // Get session-scoped storage for filter operations (only when needed)
                    const storage = await getSessionStorage(authManager);
                    return listTasks(args, storage);
                }
                case 'create':
                    return (0, crud_1.createTask)(args);
                case 'get':
                    return (0, crud_1.getTask)(args);
                case 'update':
                    return (0, crud_1.updateTask)(args);
                case 'delete':
                    return (0, crud_1.deleteTask)(args);
                case 'assign':
                    return (0, assignees_1.assignUsers)(args);
                case 'unassign':
                    return (0, assignees_1.unassignUsers)(args);
                case 'list-assignees':
                    return (0, assignees_1.listAssignees)(args);
                case 'comment':
                    return (0, comments_1.handleComment)(args);
                case 'attach':
                    return handleAttach();
                case 'bulk-update':
                    return (0, bulk_operations_1.bulkUpdateTasks)(args);
                case 'bulk-delete':
                    return (0, bulk_operations_1.bulkDeleteTasks)(args);
                case 'bulk-create':
                    return (0, bulk_operations_1.bulkCreateTasks)(args);
                // Handle relation subcommands
                case 'relate':
                case 'unrelate':
                case 'relations':
                    return (0, tasks_relations_1.handleRelationSubcommands)({
                        subcommand: args.subcommand,
                        id: args.id,
                        otherTaskId: args.otherTaskId,
                        relationKind: args.relationKind,
                    });
                // Handle reminder operations
                case 'add-reminder':
                    return (0, reminders_1.addReminder)(args);
                case 'remove-reminder':
                    return (0, reminders_1.removeReminder)(args);
                case 'list-reminders':
                    return (0, reminders_1.listReminders)(args);
                case 'apply-label':
                    return (0, labels_1.applyLabels)(args);
                case 'remove-label':
                    return (0, labels_1.removeLabels)(args);
                case 'list-labels':
                    return (0, labels_1.listTaskLabels)(args);
                default:
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Unknown subcommand: ${args.subcommand}`);
            }
        }
        catch (error) {
            if (error instanceof types_1.MCPError) {
                throw error;
            }
            throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, `Task operation error: ${error instanceof Error ? error.message : String(error)}`);
        }
    });
}
//# sourceMappingURL=index.js.map