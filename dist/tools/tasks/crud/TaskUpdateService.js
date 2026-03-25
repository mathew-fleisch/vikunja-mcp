"use strict";
/**
 * Task Update Service
 * Handles task updates with field diffing and relationship management
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateTask = updateTask;
const types_1 = require("../../../types");
const client_1 = require("../../../client");
const validation_1 = require("../validation");
const auth_error_handler_1 = require("../../../utils/auth-error-handler");
const retry_1 = require("../../../utils/retry");
const error_handler_1 = require("../../../utils/error-handler");
const constants_1 = require("../constants");
const TaskResponseFormatter_1 = require("./TaskResponseFormatter");
const response_factory_1 = require("../../../utils/response-factory");
/**
 * Updates a task with comprehensive field diffing and relationship management
 */
async function updateTask(args) {
    try {
        if (!args.id) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for update operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        // Validate date if provided
        if (args.dueDate) {
            (0, validation_1.validateDateString)(args.dueDate, 'dueDate');
        }
        const client = await (0, client_1.getClientFromContext)();
        // Analyze current state and track changes
        const updateState = await analyzeUpdateState(client, args.id, args);
        // Build and apply the update
        const updateData = buildUpdateData(updateState.currentTask, args);
        await client.tasks.updateTask(args.id, updateData);
        // Update labels if provided
        if (args.labels !== undefined) {
            await updateTaskLabels(client, args.id, args.labels);
        }
        // Update assignees if provided
        if (args.assignees !== undefined) {
            await updateTaskAssignees(client, args.id, args.assignees);
        }
        // Fetch the complete updated task
        const completeTask = await client.tasks.getTask(args.id);
        const response = (0, TaskResponseFormatter_1.createTaskResponse)('update-task', 'Task updated successfully', { task: completeTask }, {
            timestamp: new Date().toISOString(),
            affectedFields: updateState.affectedFields,
            previousState: updateState.previousState,
            taskId: args.id,
        }, undefined, // verbosity (ignored - using standard AORP)
        undefined, // useOptimizedFormat (ignored - using standard AORP)
        undefined, // useAorp (ignored - always using AORP)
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
            throw (0, error_handler_1.handleFetchError)(error, 'update task');
        }
        // Use standardized error transformation for all other errors
        if (args.id) {
            throw (0, error_handler_1.handleStatusCodeError)(error, 'update task', args.id, `Task with ID ${args.id} not found`);
        }
        throw (0, error_handler_1.transformApiError)(error, 'Failed to update task');
    }
}
/**
 * Analyzes the current task state and determines which fields are being updated
 */
async function analyzeUpdateState(client, taskId, args) {
    // Fetch the current task to preserve all fields and track changes
    const currentTask = await client.tasks.getTask(taskId);
    const previousState = {};
    if (currentTask.title !== undefined)
        previousState.title = currentTask.title;
    if (currentTask.description !== undefined)
        previousState.description = currentTask.description;
    if (currentTask.due_date !== undefined)
        previousState.due_date = currentTask.due_date;
    if (currentTask.priority !== undefined)
        previousState.priority = currentTask.priority;
    if (currentTask.done !== undefined)
        previousState.done = currentTask.done;
    if (currentTask.repeat_after !== undefined)
        previousState.repeat_after = currentTask.repeat_after;
    if (currentTask.repeat_mode !== undefined)
        previousState.repeat_mode = currentTask.repeat_mode;
    // Track which fields are being updated
    const affectedFields = [];
    if (args.title !== undefined && args.title !== currentTask.title)
        affectedFields.push('title');
    if (args.description !== undefined && args.description !== currentTask.description)
        affectedFields.push('description');
    if (args.dueDate !== undefined && args.dueDate !== currentTask.due_date)
        affectedFields.push('dueDate');
    if (args.priority !== undefined && args.priority !== currentTask.priority)
        affectedFields.push('priority');
    if (args.done !== undefined && args.done !== currentTask.done)
        affectedFields.push('done');
    if (args.repeatAfter !== undefined && args.repeatAfter !== currentTask.repeat_after)
        affectedFields.push('repeatAfter');
    if (args.repeatMode !== undefined && args.repeatMode !== currentTask.repeat_mode)
        affectedFields.push('repeatMode');
    if (args.labels !== undefined)
        affectedFields.push('labels');
    if (args.assignees !== undefined)
        affectedFields.push('assignees');
    return {
        currentTask,
        previousState,
        affectedFields
    };
}
/**
 * Builds the update data object by merging current task data with updates
 * This prevents the API from clearing fields that aren't explicitly updated
 */
function buildUpdateData(currentTask, args) {
    const updateData = {
        ...currentTask,
        // Override with any provided updates
        ...(args.title !== undefined && { title: args.title }),
        ...(args.description !== undefined && { description: args.description }),
        ...(args.dueDate !== undefined && { due_date: args.dueDate }),
        ...(args.priority !== undefined && { priority: args.priority }),
        ...(args.done !== undefined && { done: args.done }),
        // Handle repeat configuration for updates
        ...(args.repeatAfter !== undefined || args.repeatMode !== undefined
            ? (() => {
                const repeatConfig = (0, validation_1.convertRepeatConfiguration)(args.repeatAfter !== undefined ? args.repeatAfter : currentTask.repeat_after, args.repeatMode !== undefined ? args.repeatMode : undefined);
                const updates = {};
                if (repeatConfig.repeat_after !== undefined)
                    updates.repeat_after = repeatConfig.repeat_after;
                if (repeatConfig.repeat_mode !== undefined)
                    updates.repeat_mode = repeatConfig.repeat_mode;
                return updates;
            })()
            : {}),
    };
    return updateData;
}
/**
 * Updates task labels with authentication error handling
 */
async function updateTaskLabels(client, taskId, labelIds) {
    try {
        await client.tasks.updateTaskLabels(taskId, {
            label_ids: labelIds,
        });
    }
    catch (labelError) {
        // Check if it's an auth error
        if ((0, auth_error_handler_1.isAuthenticationError)(labelError)) {
            throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, constants_1.AUTH_ERROR_MESSAGES.LABEL_UPDATE);
        }
        throw labelError;
    }
}
/**
 * Updates task assignees with diff calculation and authentication error handling
 */
async function updateTaskAssignees(client, taskId, newAssigneeIds) {
    try {
        // Get current assignees to calculate diff
        const currentTask = await client.tasks.getTask(taskId);
        const currentAssigneeIds = currentTask.assignees?.map((a) => a.id) || [];
        // Calculate which assignees to add and remove
        const toAdd = newAssigneeIds.filter((id) => !currentAssigneeIds.includes(id));
        const toRemove = currentAssigneeIds.filter((id) => !newAssigneeIds.includes(id));
        // Add new assignees first to avoid leaving task unassigned if removal fails
        if (toAdd.length > 0) {
            await client.tasks.bulkAssignUsersToTask(taskId, {
                user_ids: toAdd,
            });
        }
        // Remove old assignees only after new ones are successfully added
        for (const userId of toRemove) {
            try {
                await client.tasks.removeUserFromTask(taskId, userId);
            }
            catch (removeError) {
                // Check if it's an auth error on remove
                if ((0, auth_error_handler_1.isAuthenticationError)(removeError)) {
                    throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, constants_1.AUTH_ERROR_MESSAGES.ASSIGNEE_REMOVE_PARTIAL);
                }
                throw removeError;
            }
        }
    }
    catch (assigneeError) {
        // Check if it's an auth error after retries
        if ((0, auth_error_handler_1.isAuthenticationError)(assigneeError)) {
            throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `${constants_1.AUTH_ERROR_MESSAGES.ASSIGNEE_UPDATE} (Retried ${retry_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries} times)`);
        }
        throw assigneeError;
    }
}
//# sourceMappingURL=TaskUpdateService.js.map