"use strict";
/**
 * Assignee operations service
 * Handles core business logic for task assignee management
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssigneeOperationsService = void 0;
const types_1 = require("../../../types");
const client_1 = require("../../../client");
const auth_error_handler_1 = require("../../../utils/auth-error-handler");
const retry_1 = require("../../../utils/retry");
const constants_1 = require("../constants");
/**
 * Service for managing task assignee operations
 */
exports.AssigneeOperationsService = {
    /**
     * Assign multiple users to a task
     */
    async assignUsersToTask(taskId, assigneeIds) {
        const client = await (0, client_1.getClientFromContext)();
        try {
            await (0, retry_1.withRetry)(() => client.tasks.bulkAssignUsersToTask(taskId, {
                user_ids: assigneeIds,
            }), {
                ...retry_1.RETRY_CONFIG.AUTH_ERRORS,
                shouldRetry: (error) => (0, auth_error_handler_1.isAuthenticationError)(error)
            });
        }
        catch (assigneeError) {
            // Check if it's an auth error after retries
            if ((0, auth_error_handler_1.isAuthenticationError)(assigneeError)) {
                throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `${constants_1.AUTH_ERROR_MESSAGES.ASSIGNEE_ASSIGN} (Retried ${retry_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries} times)`);
            }
            throw assigneeError;
        }
    },
    /**
     * Remove multiple users from a task
     */
    async removeUsersFromTask(taskId, userIds) {
        const client = await (0, client_1.getClientFromContext)();
        // Remove users from the task with retry logic
        for (const userId of userIds) {
            try {
                await (0, retry_1.withRetry)(() => client.tasks.removeUserFromTask(taskId, userId), {
                    ...retry_1.RETRY_CONFIG.AUTH_ERRORS,
                    shouldRetry: (error) => (0, auth_error_handler_1.isAuthenticationError)(error)
                });
            }
            catch (removeError) {
                // Check if it's an auth error after retries
                if ((0, auth_error_handler_1.isAuthenticationError)(removeError)) {
                    throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `${constants_1.AUTH_ERROR_MESSAGES.ASSIGNEE_REMOVE} (Retried ${retry_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries} times)`);
                }
                throw removeError;
            }
        }
    },
    /**
     * Fetch task data to get current assignees
     */
    async fetchTaskWithAssignees(taskId) {
        const client = await (0, client_1.getClientFromContext)();
        const task = await client.tasks.getTask(taskId);
        // Ensure required properties exist for TaskWithAssignees
        if (!task.id) {
            throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, 'Task returned from API is missing required id field');
        }
        return {
            ...task,
            id: task.id,
            title: task.title || '',
            assignees: task.assignees || [],
        };
    },
    /**
     * Extract assignee information from task
     */
    extractAssignees(task) {
        return task.assignees || [];
    },
    /**
     * Create minimal task representation with assignees
     */
    createMinimalTaskWithAssignees(task) {
        const assignees = exports.AssigneeOperationsService.extractAssignees(task);
        return {
            ...(task.id !== undefined && { id: task.id }),
            title: task.title,
            assignees: assignees,
        };
    }
};
//# sourceMappingURL=AssigneeOperationsService.js.map