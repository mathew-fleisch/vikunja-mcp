"use strict";
/**
 * Simplified bulk operations for tasks (~250 lines)
 * Consolidates BulkOperationProcessor, BulkOperationErrorHandler, BulkOperationValidator, and BatchProcessorFactory
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.bulkUpdateTasks = bulkUpdateTasks;
exports.bulkDeleteTasks = bulkDeleteTasks;
exports.bulkCreateTasks = bulkCreateTasks;
const index_1 = require("../../index");
const retry_1 = require("../../utils/retry");
const batch_processor_1 = require("../../utils/performance/batch-processor");
const validation_1 = require("./validation");
const response_factory_1 = require("../../utils/response-factory");
const constants_1 = require("./constants");
const BulkOperationValidator_1 = require("./bulk/BulkOperationValidator");
// ==================== BATCH PROCESSORS ====================
const processors = {
    update: new batch_processor_1.BatchProcessor({ maxConcurrency: 5, batchSize: 10, enableMetrics: true, batchDelay: 0 }),
    delete: new batch_processor_1.BatchProcessor({ maxConcurrency: 3, batchSize: 5, enableMetrics: true, batchDelay: 100 }),
    create: new batch_processor_1.BatchProcessor({ maxConcurrency: 8, batchSize: 15, enableMetrics: true, batchDelay: 0 }),
};
// ==================== VALIDATION WRAPPERS ====================
// Re-use validation logic from BulkOperationValidator to eliminate duplication
const validateBulkUpdate = (args) => {
    BulkOperationValidator_1.bulkOperationValidator.validateBulkUpdate(args);
    BulkOperationValidator_1.bulkOperationValidator.preprocessFieldValue(args);
    BulkOperationValidator_1.bulkOperationValidator.validateFieldConstraints(args);
};
const validateBulkCreate = (args) => BulkOperationValidator_1.bulkOperationValidator.validateBulkCreate(args);
const validateBulkDelete = (args) => BulkOperationValidator_1.bulkOperationValidator.validateBulkDelete(args);
const successResponse = (op, msg, tasks, meta) => ({
    content: [{ type: 'text', text: (0, response_factory_1.formatAorpAsMarkdown)((0, index_1.createStandardResponse)(op, msg, { tasks }, { timestamp: new Date().toISOString(), ...meta })) }]
});
// ==================== BULK UPDATE ====================
async function bulkUpdateTasks(args) {
    try {
        validateBulkUpdate(args);
        // Validation ensures taskIds exists
        const taskIds = args.taskIds ?? [];
        const client = await (0, index_1.getClientFromContext)();
        const updateWithFallback = async () => {
            const updateResult = await processors.update.processBatches(taskIds, async (taskId) => {
                const current = await client.tasks.getTask(taskId);
                const update = (0, validation_1.applyFieldUpdate)({ ...current }, args.field, args.value);
                const updated = await client.tasks.updateTask(taskId, update);
                if (args.field === 'assignees' && Array.isArray(args.value)) {
                    const currentAssignees = (await client.tasks.getTask(taskId)).assignees?.map((a) => a.id) || [];
                    if (args.value.length > 0) {
                        try {
                            await (0, retry_1.withRetry)(() => client.tasks.bulkAssignUsersToTask(taskId, { user_ids: args.value }), { ...index_1.RETRY_CONFIG.AUTH_ERRORS, shouldRetry: index_1.isAuthenticationError });
                        }
                        catch (assigneeError) {
                            if ((0, index_1.isAuthenticationError)(assigneeError))
                                throw new index_1.MCPError(index_1.ErrorCode.API_ERROR, 'Assignee operations may have authentication issues');
                            throw assigneeError;
                        }
                    }
                    for (const userId of currentAssignees) {
                        try {
                            await (0, retry_1.withRetry)(() => client.tasks.removeUserFromTask(taskId, userId), { ...index_1.RETRY_CONFIG.AUTH_ERRORS, shouldRetry: index_1.isAuthenticationError });
                        }
                        catch (e) {
                            if ((0, index_1.isAuthenticationError)(e))
                                throw new index_1.MCPError(index_1.ErrorCode.API_ERROR, `${constants_1.AUTH_ERROR_MESSAGES.ASSIGNEE_REMOVE_PARTIAL} (Retried ${index_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries} times)`);
                            throw e;
                        }
                    }
                }
                if (args.field === 'labels' && Array.isArray(args.value)) {
                    await (0, retry_1.withRetry)(() => client.tasks.updateTaskLabels(taskId, { label_ids: args.value }), { ...index_1.RETRY_CONFIG.AUTH_ERRORS, shouldRetry: index_1.isAuthenticationError });
                }
                return updated;
            });
            if (updateResult.failed.length > 0 && updateResult.successful.length === 0) {
                const firstError = updateResult.failed[0]?.error;
                // Preserve MCPError instances with auth messages
                if (firstError instanceof index_1.MCPError && firstError.message.includes('authentication'))
                    throw firstError;
                throw new index_1.MCPError(index_1.ErrorCode.API_ERROR, `Bulk update failed. Could not update any tasks. Failed IDs: ${updateResult.failed.map(f => f.originalItem).join(', ')}`);
            }
            return successResponse('update-task', `Successfully updated ${taskIds.length} tasks`, updateResult.successful, {
                count: taskIds.length, affectedFields: [args.field], performanceMetrics: {
                    totalDuration: updateResult.metrics.totalDuration, operationsPerSecond: updateResult.metrics.operationsPerSecond,
                    apiCallsUsed: updateResult.metrics.successfulOperations + updateResult.metrics.failedOperations,
                },
            });
        };
        try {
            if (!args.field)
                throw new index_1.MCPError(index_1.ErrorCode.VALIDATION_ERROR, 'Field required');
            const bulkOp = { task_ids: taskIds, field: args.field, value: args.value };
            if (args.field === 'repeat_mode' && typeof args.value === 'string') {
                bulkOp.value = constants_1.REPEAT_MODE_MAP[args.value] ?? args.value;
            }
            const result = await client.tasks.bulkUpdateTasks(bulkOp);
            let updatedTasks = [];
            let shouldFallback = false;
            if (Array.isArray(result) && result.length > 0) {
                const isValid = result.every(t => t && typeof t === 'object' && 'project_id' in t && 'title' in t);
                let hasValue = true;
                if (args.field && ['priority', 'done', 'due_date', 'project_id'].includes(args.field)) {
                    hasValue = result.every(t => t[args.field] === args.value);
                }
                if (isValid && hasValue) {
                    updatedTasks = result;
                }
                else if (isValid && !hasValue) {
                    // API returned success but values weren't updated - trigger fallback
                    shouldFallback = true;
                }
            }
            // If we have valid updated tasks and no fallback needed, return success
            if (updatedTasks.length > 0 && !shouldFallback) {
                return successResponse('update-task', `Successfully updated ${taskIds.length} tasks`, updatedTasks, { count: taskIds.length, affectedFields: [args.field] });
            }
            if (shouldFallback) {
                index_1.logger.warn('Bulk update API returned success but values not updated, falling back to individual updates');
                return await updateWithFallback();
            }
            const fetchResult = await processors.update.processBatches(taskIds, async (id) => await client.tasks.getTask(id));
            return successResponse('update-task', `Successfully updated ${taskIds.length} tasks${fetchResult.failed.length > 0 ? ` (${fetchResult.failed.length} could not be fetched)` : ''}`, fetchResult.successful, {
                count: taskIds.length, affectedFields: [args.field], ...(fetchResult.failed.length > 0 && { fetchErrors: fetchResult.failed.length }),
            });
        }
        catch (bulkError) {
            index_1.logger.warn('Bulk API failed, using fallback', { error: bulkError.message });
            return await updateWithFallback();
        }
    }
    catch (error) {
        if (error instanceof index_1.MCPError)
            throw error;
        if (error instanceof Error && (error.message.includes('fetch failed') || error.message.includes('ECONNREFUSED') || error.message.includes('ENOTFOUND')))
            throw (0, index_1.handleFetchError)(error, 'bulk update tasks');
        throw (0, index_1.transformApiError)(error, 'Failed to bulk update tasks');
    }
}
// ==================== BULK DELETE ====================
async function bulkDeleteTasks(args) {
    try {
        validateBulkDelete(args);
        // Validation ensures taskIds exists
        const taskIds = args.taskIds ?? [];
        const client = await (0, index_1.getClientFromContext)();
        const fetchResult = await processors.delete.processBatches(taskIds, async (id) => await client.tasks.getTask(id));
        const deletionResult = await processors.delete.processBatches(taskIds, async (id) => { await client.tasks.deleteTask(id); return { taskId: id, deleted: true }; });
        if (deletionResult.failed.length > 0) {
            const failedIds = deletionResult.failed.map(f => f.originalItem);
            if (deletionResult.successful.length > 0) {
                return successResponse('delete-task', `Bulk delete partially completed. Successfully deleted ${deletionResult.successful.length} tasks. Failed to delete task IDs: ${failedIds.join(', ')}`, [], {
                    count: deletionResult.successful.length, failedCount: deletionResult.failed.length, failedIds, previousState: fetchResult.successful, success: false,
                });
            }
            throw new index_1.MCPError(index_1.ErrorCode.API_ERROR, `Bulk delete failed. Could not delete any tasks. Failed IDs: ${failedIds.join(', ')}`);
        }
        return successResponse('delete-task', `Successfully deleted ${taskIds.length} tasks`, [], { count: taskIds.length, deletedTaskIds: taskIds, previousState: fetchResult.successful });
    }
    catch (error) {
        if (error instanceof index_1.MCPError)
            throw error;
        if (error instanceof Error && (error.message.includes('fetch failed') || error.message.includes('ECONNREFUSED') || error.message.includes('ENOTFOUND')))
            throw (0, index_1.handleFetchError)(error, 'bulk delete tasks');
        throw (0, index_1.transformApiError)(error, 'Failed to bulk delete tasks');
    }
}
// ==================== BULK CREATE ====================
async function bulkCreateTasks(args) {
    try {
        validateBulkCreate(args);
    }
    catch (error) {
        // Preserve validation errors
        if (error instanceof index_1.MCPError)
            throw error;
        throw error;
    }
    try {
        const client = await (0, index_1.getClientFromContext)();
        // Validation ensures projectId and tasks exist
        const projectId = args.projectId ?? 0;
        const tasks = args.tasks ?? [];
        const creationResult = await processors.create.processBatches(tasks.map((_, i) => i), async (index) => {
            const t = tasks[index];
            if (!t)
                throw new Error(`Task data at index ${index} is undefined`);
            const newTask = { title: t.title, project_id: projectId };
            if (t.description !== undefined)
                newTask.description = t.description;
            if (t.dueDate !== undefined)
                newTask.due_date = t.dueDate;
            if (t.priority !== undefined)
                newTask.priority = t.priority;
            if (t.repeatAfter !== undefined || t.repeatMode !== undefined) {
                const rc = (0, validation_1.convertRepeatConfiguration)(t.repeatAfter, t.repeatMode);
                if (rc.repeat_after !== undefined)
                    newTask.repeat_after = rc.repeat_after;
                if (rc.repeat_mode !== undefined)
                    newTask.repeat_mode = rc.repeat_mode;
            }
            const created = await client.tasks.createTask(projectId, newTask);
            if (!created.id)
                return created;
            // Narrow type - id is guaranteed to exist after early return
            const createdId = created.id;
            try {
                const labels = t.labels;
                if (labels && labels.length > 0)
                    await (0, retry_1.withRetry)(() => client.tasks.updateTaskLabels(createdId, { label_ids: labels }), { maxRetries: index_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries ?? 3, timeout: (index_1.RETRY_CONFIG.AUTH_ERRORS.initialDelay ?? 1000) + (index_1.RETRY_CONFIG.AUTH_ERRORS.maxDelay ?? 10000), shouldRetry: index_1.isAuthenticationError });
                const assignees = t.assignees;
                if (assignees && assignees.length > 0) {
                    try {
                        await (0, retry_1.withRetry)(() => client.tasks.bulkAssignUsersToTask(createdId, { user_ids: assignees }), { maxRetries: index_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries ?? 3, timeout: (index_1.RETRY_CONFIG.AUTH_ERRORS.initialDelay ?? 1000) + (index_1.RETRY_CONFIG.AUTH_ERRORS.maxDelay ?? 10000), shouldRetry: index_1.isAuthenticationError });
                    }
                    catch (assigneeError) {
                        if ((0, index_1.isAuthenticationError)(assigneeError)) {
                            throw new index_1.MCPError(index_1.ErrorCode.API_ERROR, 'Assignee operations may have authentication issues');
                        }
                        // Wrap assignee errors to distinguish from createTask errors
                        if (assigneeError instanceof Error) {
                            const wrappedError = new index_1.MCPError(index_1.ErrorCode.API_ERROR, assigneeError.message);
                            wrappedError.isLabelAssigneeError = true;
                            throw wrappedError;
                        }
                        throw assigneeError;
                    }
                }
                return await client.tasks.getTask(createdId);
            }
            catch (updateError) {
                // Clean up the created task since labels/assignees failed
                try {
                    await client.tasks.deleteTask(createdId);
                }
                catch (deleteError) {
                    index_1.logger.error('Cleanup failed', deleteError);
                }
                // Wrap label errors to distinguish from createTask errors
                if (updateError instanceof Error && !(updateError instanceof index_1.MCPError)) {
                    const wrappedError = new index_1.MCPError(index_1.ErrorCode.API_ERROR, updateError.message);
                    wrappedError.isLabelAssigneeError = true;
                    throw wrappedError;
                }
                throw updateError;
            }
        });
        const failedTasks = creationResult.failed.map(f => ({ index: f.originalItem, error: f.error instanceof Error ? f.error.message : String(f.error) }));
        if (failedTasks.length > 0 && creationResult.successful.length === 0) {
            const firstError = creationResult.failed[0]?.error;
            // Preserve MCPError instances with auth messages or label/assignee marker
            if (firstError instanceof index_1.MCPError && (firstError.message.includes('authentication') || firstError.isLabelAssigneeError === true))
                throw firstError;
            // Transform all other errors (including API errors) into generic bulk create error
            throw new index_1.MCPError(index_1.ErrorCode.API_ERROR, `Bulk create failed. Could not create any tasks`);
        }
        return successResponse('create-tasks', failedTasks.length > 0 ? `Bulk create partially completed. Successfully created ${creationResult.successful.length} tasks, ${failedTasks.length} failed.` : `Successfully created ${creationResult.successful.length} tasks`, creationResult.successful, {
            count: creationResult.successful.length, success: failedTasks.length === 0, ...(failedTasks.length > 0 && { failedCount: failedTasks.length, failures: failedTasks }),
        });
    }
    catch (error) {
        // Preserve MCPError instances from validation
        if (error instanceof index_1.MCPError)
            throw error;
        // Preserve fetch/connection errors
        if (error instanceof Error && (error.message.includes('fetch failed') || error.message.includes('ECONNREFUSED') || error.message.includes('ENOTFOUND'))) {
            throw (0, index_1.handleFetchError)(error, 'bulk create tasks');
        }
        // Transform all other errors into generic bulk create error
        throw new index_1.MCPError(index_1.ErrorCode.API_ERROR, 'Bulk create failed. Could not create any tasks');
    }
}
//# sourceMappingURL=bulk-operations-simplified.js.map