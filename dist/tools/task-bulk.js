"use strict";
/**
 * Task Bulk Operations Tool
 * Handles bulk task operations: bulk-create, bulk-update, bulk-delete
 * Replaces monolithic tasks tool with focused individual tool
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTaskBulkTool = registerTaskBulkTool;
const zod_1 = require("zod");
const types_1 = require("../types");
const client_1 = require("../client");
const logger_1 = require("../utils/logger");
const error_handler_1 = require("../utils/error-handler");
/**
 * Register task bulk operations tool
 */
function registerTaskBulkTool(server, authManager, clientFactory) {
    server.tool('vikunja_task_bulk', 'Manage bulk task operations: create, update, delete multiple tasks', {
        operation: zod_1.z.enum(['bulk-create', 'bulk-update', 'bulk-delete']),
        // Bulk operation fields
        taskIds: zod_1.z.array(zod_1.z.number()).optional(),
        field: zod_1.z.string().optional(),
        value: zod_1.z.unknown().optional(),
        projectId: zod_1.z.number().optional(), // Add projectId for bulk-create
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
    }, async (args) => {
        try {
            logger_1.logger.debug('Executing task bulk operations tool', { operation: args.operation, taskCount: args.tasks?.length || args.taskIds?.length });
            // Check authentication
            if (!authManager.isAuthenticated()) {
                throw (0, error_handler_1.createAuthRequiredError)('access task bulk operations');
            }
            // Set the client factory for this request if provided
            if (clientFactory) {
                await (0, client_1.setGlobalClientFactory)(clientFactory);
            }
            // Test client connection
            await (0, client_1.getClientFromContext)();
            switch (args.operation) {
                case 'bulk-create': {
                    const { bulkCreateTasks } = await import('./tasks/bulk-operations.js');
                    // Filter out undefined values for type safety
                    if (!args.projectId) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'projectId is required for bulk create operations');
                    }
                    // Filter out undefined values from tasks to satisfy exactOptionalPropertyTypes
                    const filteredTasks = (args.tasks || []).map(task => {
                        const filteredTask = { title: task.title };
                        if (task.description !== undefined)
                            filteredTask.description = task.description;
                        if (task.dueDate !== undefined)
                            filteredTask.due_date = task.dueDate;
                        if (task.priority !== undefined)
                            filteredTask.priority = task.priority;
                        if (task.labels !== undefined)
                            filteredTask.labels = task.labels;
                        if (task.assignees !== undefined)
                            filteredTask.assignees = task.assignees;
                        if (task.repeatAfter !== undefined)
                            filteredTask.repeat_after = task.repeatAfter;
                        if (task.repeatMode !== undefined)
                            filteredTask.repeat_mode = task.repeatMode;
                        return filteredTask;
                    });
                    const filteredArgs = {
                        projectId: args.projectId,
                        tasks: filteredTasks
                    };
                    return bulkCreateTasks(filteredArgs);
                }
                case 'bulk-update': {
                    const { bulkUpdateTasks } = await import('./tasks/bulk-operations.js');
                    // Filter out undefined values for type safety
                    if (!args.field) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'field is required for bulk update operations');
                    }
                    const filteredArgs = {
                        taskIds: args.taskIds || [],
                        field: args.field,
                        value: args.value
                    };
                    return bulkUpdateTasks(filteredArgs);
                }
                case 'bulk-delete': {
                    const { bulkDeleteTasks } = await import('./tasks/bulk-operations.js');
                    // Filter out undefined values for type safety
                    const filteredArgs = {
                        taskIds: args.taskIds || []
                    };
                    return bulkDeleteTasks(filteredArgs);
                }
                default:
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Unknown operation: ${String(args.operation)}`);
            }
        }
        catch (error) {
            if (error instanceof types_1.MCPError) {
                throw error;
            }
            throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, `Task bulk operation error: ${error instanceof Error ? error.message : String(error)}`);
        }
    });
}
//# sourceMappingURL=task-bulk.js.map