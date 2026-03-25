"use strict";
/**
 * Task Deletion Service
 * Handles task deletion with graceful error handling and response formatting
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTask = deleteTask;
const types_1 = require("../../../types");
const client_1 = require("../../../client");
const validation_1 = require("../validation");
const error_handler_1 = require("../../../utils/error-handler");
const TaskResponseFormatter_1 = require("./TaskResponseFormatter");
const response_factory_1 = require("../../../utils/response-factory");
/**
 * Deletes a task with graceful error handling and informative response
 */
async function deleteTask(args) {
    try {
        if (!args.id) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for delete operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        const client = await (0, client_1.getClientFromContext)();
        // Try to get task before deletion for response, but handle failure gracefully
        const deletionContext = await gatherDeletionContext(client, args.id);
        // Perform the deletion
        await client.tasks.deleteTask(args.id);
        const response = (0, TaskResponseFormatter_1.createTaskResponse)('delete-task', deletionContext.taskToDelete
            ? `Task "${deletionContext.taskToDelete.title}" deleted successfully`
            : `Task ${args.id} deleted successfully`, deletionContext.taskToDelete ? { task: deletionContext.taskToDelete } : { deletedTaskId: args.id }, {
            timestamp: new Date().toISOString(),
            taskId: args.id,
            ...(deletionContext.taskToDelete?.title && { taskTitle: deletionContext.taskToDelete.title }),
        }, undefined, // verbosity (ignored)
        undefined, // useOptimizedFormat (ignored)
        undefined, // useAorp (ignored)
        undefined, // aorpConfig (using auto-generated)
        args.sessionId);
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
        // Re-throw MCPError instances without modification
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        // Handle fetch/connection errors with helpful guidance
        if (error instanceof Error && (error.message.includes('fetch failed') ||
            error.message.includes('ECONNREFUSED') ||
            error.message.includes('ENOTFOUND'))) {
            throw (0, error_handler_1.handleFetchError)(error, 'delete task');
        }
        // Use standardized error transformation for all other errors
        if (args.id) {
            throw (0, error_handler_1.handleStatusCodeError)(error, 'delete task', args.id, `Task with ID ${args.id} not found`);
        }
        throw (0, error_handler_1.transformApiError)(error, 'Failed to delete task');
    }
}
/**
 * Gathers information about the task before deletion for better response messaging
 * Handles cases where the task might not exist or be accessible
 */
async function gatherDeletionContext(client, taskId) {
    let taskToDelete;
    let retrievalSuccess = false;
    try {
        taskToDelete = await client.tasks.getTask(taskId);
        retrievalSuccess = true;
    }
    catch {
        // If we can't get the task, proceed with deletion anyway
        // This handles cases where the task exists but isn't accessible due to permissions
        // or the task is already deleted/inconsistent state
        taskToDelete = undefined;
        retrievalSuccess = false;
    }
    return {
        taskToDelete,
        retrievalSuccess
    };
}
//# sourceMappingURL=TaskDeletionService.js.map