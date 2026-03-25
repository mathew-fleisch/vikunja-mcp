"use strict";
/**
 * Error handling and fallback logic for bulk operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.bulkOperationErrorHandler = void 0;
const types_1 = require("../../../types");
const client_1 = require("../../../client");
const logger_1 = require("../../../utils/logger");
const response_factory_1 = require("../../../utils/response-factory");
const auth_error_handler_1 = require("../../../utils/auth-error-handler");
const retry_1 = require("../../../utils/retry");
const index_1 = require("./index");
const constants_1 = require("../constants");
const validation_1 = require("../validation");
/**
 * Handles fallback logic when bulk APIs fail
 */
exports.bulkOperationErrorHandler = {
    /**
     * Handle bulk update fallback when main API fails
     */
    async handleBulkUpdateFallback(args, taskIds, bulkError) {
        logger_1.logger.warn('Bulk update API failed, falling back to individual updates', {
            error: bulkError instanceof Error ? bulkError.message : String(bulkError),
            field: args.field,
        });
        const client = await (0, client_1.getClientFromContext)();
        // Perform bulk update using individual task updates as fallback
        const updateResult = await index_1.BatchProcessorFactory.processBatches(taskIds, async (taskId) => {
            return await this.updateIndividualTask(client, taskId, args);
        }, 'bulk_update_individual_fallback');
        // Process results and handle failures
        return await this.processUpdateResults(args, taskIds, updateResult);
    },
    /**
     * Update a single task as part of fallback logic
     */
    async updateIndividualTask(client, taskId, args) {
        // Fetch current task to preserve required fields
        const currentTask = await client.tasks.getTask(taskId);
        // Apply field update using shared utility
        const updateData = (0, validation_1.applyFieldUpdate)({ ...currentTask }, args.field, args.value);
        // Update the task
        const updatedTask = await client.tasks.updateTask(taskId, updateData);
        // Handle special fields that require separate API calls
        await this.handleSpecialFields(client, taskId, args, updatedTask);
        return updatedTask;
    },
    /**
     * Handle fields that require separate API calls (assignees, labels)
     */
    async handleSpecialFields(client, taskId, args, _updatedTask) {
        if (args.field === 'assignees' && Array.isArray(args.value)) {
            await this.handleAssigneeUpdate(client, taskId, args.value);
        }
        if (args.field === 'labels' && Array.isArray(args.value)) {
            await (0, retry_1.withRetry)(() => client.tasks.updateTaskLabels(taskId, {
                label_ids: args.value,
            }), {
                ...retry_1.RETRY_CONFIG.AUTH_ERRORS,
                shouldRetry: (error) => (0, auth_error_handler_1.isAuthenticationError)(error)
            });
        }
    },
    /**
     * Handle assignee updates with proper error handling
     */
    async handleAssigneeUpdate(client, taskId, newAssigneeIds) {
        try {
            // Replace all assignees with the new list
            const currentTaskWithAssignees = await client.tasks.getTask(taskId);
            const currentAssigneeIds = currentTaskWithAssignees.assignees?.map((a) => a.id) || [];
            // Add new assignees first to avoid leaving task unassigned
            if (newAssigneeIds.length > 0) {
                await (0, retry_1.withRetry)(() => client.tasks.bulkAssignUsersToTask(taskId, {
                    user_ids: newAssigneeIds,
                }), {
                    ...retry_1.RETRY_CONFIG.AUTH_ERRORS,
                    shouldRetry: (error) => (0, auth_error_handler_1.isAuthenticationError)(error)
                });
            }
            // Remove old assignees only after new ones are successfully added
            for (const userId of currentAssigneeIds) {
                try {
                    await (0, retry_1.withRetry)(() => client.tasks.removeUserFromTask(taskId, userId), {
                        ...retry_1.RETRY_CONFIG.AUTH_ERRORS,
                        shouldRetry: (error) => (0, auth_error_handler_1.isAuthenticationError)(error)
                    });
                }
                catch (removeError) {
                    if ((0, auth_error_handler_1.isAuthenticationError)(removeError)) {
                        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `${constants_1.AUTH_ERROR_MESSAGES.ASSIGNEE_REMOVE_PARTIAL} (Retried ${retry_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries} times)`);
                    }
                    throw removeError;
                }
            }
        }
        catch (assigneeError) {
            if ((0, auth_error_handler_1.isAuthenticationError)(assigneeError)) {
                throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `${constants_1.AUTH_ERROR_MESSAGES.ASSIGNEE_BULK_UPDATE} (Retried ${retry_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries} times)`);
            }
            throw assigneeError;
        }
    },
    /**
     * Process update results and handle various failure scenarios
     */
    async processUpdateResults(args, taskIds, updateResult) {
        const failures = updateResult.failed;
        const successCount = updateResult.successful.length;
        if (failures.length > 0) {
            this.handleUpdateFailures(args, failures, successCount);
        }
        // Use successful tasks from the update operation, or fetch fresh if needed
        let updatedTasks = updateResult.successful;
        let failedFetches = 0;
        if (updatedTasks.length < successCount) {
            const fetchResult = await index_1.BatchProcessorFactory.processBatches(taskIds, async (taskId) => {
                const client = await (0, client_1.getClientFromContext)();
                return await client.tasks.getTask(taskId);
            }, 'bulk_update_final_fetch');
            updatedTasks = fetchResult.successful;
            failedFetches = fetchResult.failed.length;
        }
        const response = (0, types_1.createStandardResponse)('update-task', `Successfully updated ${taskIds.length} tasks${failedFetches > 0 ? ` (${failedFetches} tasks could not be fetched after update)` : ''}`, { tasks: updatedTasks }, {
            timestamp: new Date().toISOString(),
            affectedFields: args.field ? [args.field] : [],
            count: taskIds.length,
            ...(failedFetches > 0 && { fetchErrors: failedFetches }),
            performanceMetrics: {
                totalDuration: updateResult.metrics.totalDuration,
                operationsPerSecond: updateResult.metrics.operationsPerSecond,
                apiCallsUsed: updateResult.metrics.successfulOperations + updateResult.metrics.failedOperations,
            },
        });
        logger_1.logger.info('Bulk update completed', {
            taskCount: taskIds.length,
            field: args.field,
        });
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(response), // createStandardResponse returns AORP object, format as markdown
                },
            ],
        };
    },
    /**
     * Handle various types of update failures
     */
    handleUpdateFailures(args, failures, successCount) {
        const failedIds = failures.map((f) => f.originalItem);
        // Check if all failures are due to assignee auth errors
        if (args.field === 'assignees') {
            const authFailures = failures.filter((f) => {
                const error = f.error;
                return (error instanceof types_1.MCPError &&
                    error.message.includes('Assignee operations may have authentication issues'));
            });
            if (authFailures.length === failures.length) {
                throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, 'Assignee operations may have authentication issues with certain Vikunja API versions. ' +
                    'This is a known limitation that prevents bulk updating assignees.');
            }
        }
        // If some succeeded, report partial success
        if (successCount > 0) {
            logger_1.logger.warn('Bulk update partially failed', {
                successCount,
                failedCount: failures.length,
                failedIds,
            });
        }
        else {
            // All failed
            throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Bulk update failed. Could not update any tasks. Failed IDs: ${failedIds.join(', ')}`);
        }
    }
};
//# sourceMappingURL=BulkOperationErrorHandler.js.map