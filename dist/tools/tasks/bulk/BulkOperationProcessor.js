"use strict";
/**
 * Main orchestration for bulk operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.BulkOperationProcessor = void 0;
const index_1 = require("../../../index");
const retry_1 = require("../../../utils/retry");
const index_2 = require("./index");
const validation_1 = require("../validation");
const constants_1 = require("../constants");
const response_factory_1 = require("../../../utils/response-factory");
/**
 * Main processor for all bulk operations
 */
exports.BulkOperationProcessor = {
    /**
     * Bulk update tasks with fallback support
     */
    async bulkUpdateTasks(args) {
        try {
            // Validate inputs
            index_2.BulkOperationValidator.validateBulkUpdate(args);
            index_2.BulkOperationValidator.preprocessFieldValue(args);
            index_2.BulkOperationValidator.validateFieldConstraints(args);
            const taskIds = args.taskIds; // Validated by BulkOperationValidator.validateBulkUpdate
            if (!taskIds) {
                throw new index_1.MCPError(index_1.ErrorCode.VALIDATION_ERROR, 'taskIds is required after validation');
            }
            const client = await (0, index_1.getClientFromContext)();
            // Try the proper bulk update API first
            try {
                return await exports.BulkOperationProcessor.attemptBulkUpdateAPI(args, taskIds, client);
            }
            catch (bulkError) {
                // Fall back to individual updates
                return await index_2.BulkOperationErrorHandler.handleBulkUpdateFallback(args, taskIds, bulkError);
            }
        }
        catch (error) {
            // Re-throw MCPError instances without modification
            if (error instanceof index_1.MCPError) {
                throw error;
            }
            // Handle fetch/connection errors with helpful guidance
            if (error instanceof Error && (error.message.includes('fetch failed') ||
                error.message.includes('ECONNREFUSED') ||
                error.message.includes('ENOTFOUND'))) {
                throw (0, index_1.handleFetchError)(error, 'bulk update tasks');
            }
            // Use standardized error transformation for all other errors
            throw (0, index_1.transformApiError)(error, 'Failed to bulk update tasks');
        }
    },
    /**
     * Attempt the bulk update API first
     */
    async attemptBulkUpdateAPI(args, taskIds, client) {
        // Build the bulk update operation
        // Note: args.field and args.value are validated to be non-undefined in BulkOperationValidator
        if (!args.field) {
            throw new index_1.MCPError(index_1.ErrorCode.VALIDATION_ERROR, 'Field is required for bulk update operation');
        }
        const bulkOperation = {
            task_ids: taskIds,
            field: args.field, // Validated by BulkOperationValidator.validateFieldConstraints
            value: args.value,
        };
        // Handle repeat_mode conversion
        if (args.field === 'repeat_mode' && typeof args.value === 'string') {
            bulkOperation.value = constants_1.REPEAT_MODE_MAP[args.value] ?? args.value;
        }
        // Call the proper bulk update API
        index_1.logger.debug('Calling bulkUpdateTasks API', { bulkOperation });
        const bulkUpdateResult = await client.tasks.bulkUpdateTasks(bulkOperation);
        // Handle inconsistent return types from the bulk update API
        const { updatedTasks, bulkUpdateSuccessful } = exports.BulkOperationProcessor.processBulkUpdateResult(args, bulkUpdateResult);
        if (!bulkUpdateSuccessful) {
            throw new Error('Bulk update API reported success but did not update task values');
        }
        // If we don't have the updated tasks yet (Message response), fetch them
        if (updatedTasks.length === 0) {
            const fetchResult = await index_2.BatchProcessorFactory.processBatches(taskIds, async (taskId) => {
                return await client.tasks.getTask(taskId);
            }, 'bulk_update_fetch');
            return exports.BulkOperationProcessor.createUpdateResponse(taskIds, fetchResult.successful, args.field || 'unknown', fetchResult.failed.length);
        }
        return exports.BulkOperationProcessor.createUpdateResponse(taskIds, updatedTasks, args.field || 'unknown', 0);
    },
    /**
     * Process the inconsistent bulk update API result
     */
    processBulkUpdateResult(args, bulkUpdateResult) {
        let updatedTasks = [];
        let bulkUpdateSuccessful = false;
        if (Array.isArray(bulkUpdateResult)) {
            if (bulkUpdateResult.length > 0) {
                bulkUpdateSuccessful = true;
                // Verify the returned tasks have the expected values
                for (const task of bulkUpdateResult) {
                    // Type guard to ensure task is a valid Task object
                    if (!exports.BulkOperationProcessor.isValidTask(task)) {
                        index_1.logger.warn('Bulk update API returned invalid task object', { task: JSON.stringify(task) });
                        bulkUpdateSuccessful = false;
                        break;
                    }
                    const fieldName = args.field;
                    if (!fieldName || !exports.BulkOperationProcessor.verifyTaskFieldValue(task, fieldName, args.value)) {
                        index_1.logger.warn(`Bulk update API returned task with unchanged ${fieldName || 'unknown'}`, {
                            taskId: task.id,
                            expected: args.value,
                            actual: task[args.field],
                        });
                        bulkUpdateSuccessful = false;
                        break;
                    }
                }
                if (bulkUpdateSuccessful) {
                    // Cast to Task[] since we've validated each item
                    updatedTasks = bulkUpdateResult;
                }
            }
        }
        else if (bulkUpdateResult &&
            typeof bulkUpdateResult === 'object' &&
            'message' in bulkUpdateResult) {
            bulkUpdateSuccessful = true;
        }
        return { updatedTasks, bulkUpdateSuccessful };
    },
    /**
     * Type guard to validate that an object is a valid Task
     */
    isValidTask(obj) {
        if (obj === null || typeof obj !== 'object') {
            return false;
        }
        const taskObj = obj;
        return ('project_id' in taskObj &&
            'title' in taskObj &&
            typeof taskObj.project_id === 'number' &&
            typeof taskObj.title === 'string');
    },
    /**
     * Verify that a task field has the expected value
     */
    verifyTaskFieldValue(task, field, value) {
        switch (field) {
            case 'priority':
            case 'done':
            case 'due_date':
            case 'project_id':
                return task[field] === value;
            default:
                return true; // For complex fields, assume success
        }
    },
    /**
     * Create the update response
     */
    createUpdateResponse(taskIds, updatedTasks, field, fetchErrors) {
        const response = (0, index_1.createStandardResponse)('update-task', `Successfully updated ${taskIds.length} tasks${fetchErrors > 0 ? ` (${fetchErrors} tasks could not be fetched after update)` : ''}`, { tasks: updatedTasks }, {
            timestamp: new Date().toISOString(),
            count: taskIds.length,
            affectedFields: [field],
            ...(fetchErrors > 0 && { fetchErrors }),
        });
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                },
            ],
        };
    },
    /**
     * Bulk delete tasks
     */
    async bulkDeleteTasks(args) {
        try {
            index_2.BulkOperationValidator.validateBulkDelete(args);
            const taskIds = args.taskIds; // Validated by BulkOperationValidator.validateBulkUpdate
            if (!taskIds) {
                throw new index_1.MCPError(index_1.ErrorCode.VALIDATION_ERROR, 'taskIds is required after validation');
            }
            const client = await (0, index_1.getClientFromContext)();
            // Fetch tasks before deletion for response metadata
            const fetchResult = await index_2.BatchProcessorFactory.processBatches(taskIds, async (taskId) => {
                return await client.tasks.getTask(taskId);
            }, 'bulk_delete_fetch');
            const tasksToDelete = fetchResult.successful;
            // Delete tasks using batch processing
            const deletionResult = await index_2.BatchProcessorFactory.processBatches(taskIds, async (taskId) => {
                await client.tasks.deleteTask(taskId);
                return { taskId, deleted: true };
            }, 'bulk_delete_execution');
            return exports.BulkOperationProcessor.processDeleteResults(taskIds, deletionResult, tasksToDelete);
        }
        catch (error) {
            // Re-throw MCPError instances without modification
            if (error instanceof index_1.MCPError) {
                throw error;
            }
            // Handle fetch/connection errors with helpful guidance
            if (error instanceof Error && (error.message.includes('fetch failed') ||
                error.message.includes('ECONNREFUSED') ||
                error.message.includes('ENOTFOUND'))) {
                throw (0, index_1.handleFetchError)(error, 'bulk delete tasks');
            }
            // Use standardized error transformation for all other errors
            throw (0, index_1.transformApiError)(error, 'Failed to bulk delete tasks');
        }
    },
    /**
     * Process delete operation results
     */
    processDeleteResults(taskIds, deletionResult, tasksToDelete) {
        const failures = deletionResult.failed;
        if (failures.length > 0) {
            const failedIds = failures.map((f) => f.originalItem);
            const successCount = deletionResult.successful.length;
            if (successCount > 0) {
                // Create a mixed success/failure response
                const response = (0, index_1.createStandardResponse)('delete-task', `Bulk delete partially completed. Successfully deleted ${successCount} tasks. Failed to delete task IDs: ${failedIds.join(', ')}`, { deletedTaskIds: failedIds.filter((id) => id !== undefined) }, {
                    timestamp: new Date().toISOString(),
                    count: successCount,
                    failedCount: failures.length,
                    failedIds: failedIds.filter((id) => id !== undefined),
                    previousState: tasksToDelete,
                    success: false, // Mark as partial failure
                });
                return {
                    content: [
                        {
                            type: 'text',
                            text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                        },
                    ],
                };
            }
            else {
                throw new index_1.MCPError(index_1.ErrorCode.API_ERROR, `Bulk delete failed. Could not delete any tasks. Failed IDs: ${failedIds.join(', ')}`);
            }
        }
        const response = (0, index_1.createStandardResponse)('delete-task', `Successfully deleted ${taskIds.length} tasks`, { deletedTaskIds: taskIds }, {
            timestamp: new Date().toISOString(),
            count: taskIds.length,
            previousState: tasksToDelete,
        });
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                },
            ],
        };
    },
    /**
     * Bulk create tasks
     */
    async bulkCreateTasks(args) {
        try {
            index_2.BulkOperationValidator.validateBulkCreate(args);
            const client = await (0, index_1.getClientFromContext)();
            const projectId = args.projectId;
            if (!projectId) {
                throw new index_1.MCPError(index_1.ErrorCode.VALIDATION_ERROR, 'projectId is required for bulk task creation');
            }
            // Create tasks using batch processor
            const tasks = args.tasks;
            if (!tasks) {
                throw new index_1.MCPError(index_1.ErrorCode.VALIDATION_ERROR, 'tasks array is required for bulk task creation');
            }
            const creationResult = await index_2.BatchProcessorFactory.getCreateProcessor().processBatches(tasks.map((_, index) => index), // Use indices as items
            async (index) => {
                const taskData = tasks[index];
                if (!taskData) {
                    throw new Error(`Task data at index ${index} is undefined`);
                }
                return await exports.BulkOperationProcessor.createIndividualTask(client, projectId, taskData, index);
            });
            return exports.BulkOperationProcessor.processCreateResults(creationResult);
        }
        catch (error) {
            // Re-throw MCPError instances without modification
            if (error instanceof index_1.MCPError) {
                throw error;
            }
            // Handle fetch/connection errors with helpful guidance
            if (error instanceof Error && (error.message.includes('fetch failed') ||
                error.message.includes('ECONNREFUSED') ||
                error.message.includes('ENOTFOUND'))) {
                throw (0, index_1.handleFetchError)(error, 'bulk create tasks');
            }
            // Use standardized error transformation for all other errors
            throw (0, index_1.transformApiError)(error, 'Failed to bulk create tasks');
        }
    },
    /**
     * Create an individual task as part of bulk operation
     */
    async createIndividualTask(client, projectId, taskData, _index) {
        // Create the base task
        const newTask = {
            title: taskData.title,
            project_id: projectId,
        };
        if (taskData.description !== undefined)
            newTask.description = taskData.description;
        if (taskData.dueDate !== undefined)
            newTask.due_date = taskData.dueDate;
        if (taskData.priority !== undefined)
            newTask.priority = taskData.priority;
        // Handle repeat configuration
        if (taskData.repeatAfter !== undefined || taskData.repeatMode !== undefined) {
            const repeatConfig = (0, validation_1.convertRepeatConfiguration)(taskData.repeatAfter, taskData.repeatMode);
            if (repeatConfig.repeat_after !== undefined)
                newTask.repeat_after = repeatConfig.repeat_after;
            if (repeatConfig.repeat_mode !== undefined) {
                newTask.repeat_mode = repeatConfig.repeat_mode;
            }
        }
        // Create the task
        const createdTask = await client.tasks.createTask(projectId, newTask);
        if (createdTask.id) {
            try {
                await exports.BulkOperationProcessor.handleTaskPostCreation(client, createdTask.id, taskData);
                // Fetch the complete task with labels and assignees
                return await client.tasks.getTask(createdTask.id);
            }
            catch (updateError) {
                // If updating labels/assignees fails, try to clean up
                try {
                    await client.tasks.deleteTask(createdTask.id);
                }
                catch (deleteError) {
                    index_1.logger.error('Failed to clean up partially created task:', deleteError);
                }
                throw updateError;
            }
        }
        return createdTask;
    },
    /**
     * Handle post-creation operations (labels, assignees)
     */
    async handleTaskPostCreation(client, taskId, taskData) {
        // Add labels and assignees if provided
        if (taskData.labels && taskData.labels.length > 0) {
            await (0, retry_1.withRetry)(() => client.tasks.updateTaskLabels(taskId, {
                label_ids: taskData.labels || [],
            }), {
                maxRetries: index_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries,
                timeout: index_1.RETRY_CONFIG.AUTH_ERRORS.initialDelay + index_1.RETRY_CONFIG.AUTH_ERRORS.maxDelay,
                shouldRetry: (error) => (0, index_1.isAuthenticationError)(error)
            });
        }
        if (taskData.assignees && taskData.assignees.length > 0) {
            try {
                await (0, retry_1.withRetry)(() => client.tasks.bulkAssignUsersToTask(taskId, {
                    user_ids: taskData.assignees || [],
                }), {
                    maxRetries: index_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries,
                    timeout: index_1.RETRY_CONFIG.AUTH_ERRORS.initialDelay + index_1.RETRY_CONFIG.AUTH_ERRORS.maxDelay,
                    shouldRetry: (error) => (0, index_1.isAuthenticationError)(error)
                });
            }
            catch (assigneeError) {
                if ((0, index_1.isAuthenticationError)(assigneeError)) {
                    throw new index_1.MCPError(index_1.ErrorCode.API_ERROR, 'Assignee operations may have authentication issues with certain Vikunja API versions. ' +
                        'This is a known limitation. The task was created but assignees could not be added. ' +
                        `(Retried ${index_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries} times). Task ID: ${taskId}`);
                }
                throw assigneeError;
            }
        }
    },
    /**
     * Process create operation results
     */
    processCreateResults(creationResult) {
        const successfulTasks = creationResult.successful;
        const failedTasks = creationResult.failed.map((f) => ({
            index: f.originalItem,
            error: f.error instanceof Error ? f.error.message : String(f.error),
        }));
        if (failedTasks.length > 0 && successfulTasks.length === 0) {
            throw new index_1.MCPError(index_1.ErrorCode.API_ERROR, `Bulk create failed. Could not create any tasks. Errors: ${JSON.stringify(failedTasks)}`);
        }
        const response = (0, index_1.createStandardResponse)('create-tasks', failedTasks.length > 0
            ? `Bulk create partially completed. Successfully created ${successfulTasks.length} tasks, ${failedTasks.length} failed.`
            : `Successfully created ${successfulTasks.length} tasks`, { tasks: successfulTasks }, {
            timestamp: new Date().toISOString(),
            count: successfulTasks.length,
            success: failedTasks.length === 0, // Mark as failed if there are any failures
            ...(failedTasks.length > 0 && {
                failedCount: failedTasks.length,
                failures: failedTasks,
            }),
        });
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                },
            ],
        };
    },
};
//# sourceMappingURL=BulkOperationProcessor.js.map