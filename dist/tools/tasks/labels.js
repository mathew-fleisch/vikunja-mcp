"use strict";
/**
 * Label operations for tasks
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyLabels = applyLabels;
exports.removeLabels = removeLabels;
exports.listTaskLabels = listTaskLabels;
const types_1 = require("../../types");
const client_1 = require("../../client");
const auth_error_handler_1 = require("../../utils/auth-error-handler");
const retry_1 = require("../../utils/retry");
const validation_1 = require("./validation");
const response_factory_1 = require("../../utils/response-factory");
/**
 * Add labels to a task
 */
async function applyLabels(args) {
    try {
        if (!args.id) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for apply-label operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        if (!args.labels || args.labels.length === 0) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'At least one label id is required');
        }
        // Validate label IDs
        args.labels.forEach((id) => (0, validation_1.validateId)(id, 'label ID'));
        const client = await (0, client_1.getClientFromContext)();
        const taskId = args.id;
        const labelIds = args.labels;
        // Add labels to the task with retry logic
        for (const labelId of labelIds) {
            try {
                await (0, retry_1.withRetry)(() => client.tasks.addLabelToTask(taskId, {
                    task_id: taskId,
                    label_id: labelId,
                }), {
                    ...retry_1.RETRY_CONFIG.AUTH_ERRORS,
                    shouldRetry: (error) => (0, auth_error_handler_1.isAuthenticationError)(error),
                });
            }
            catch (labelError) {
                // Check if it's an auth error after retries
                if ((0, auth_error_handler_1.isAuthenticationError)(labelError)) {
                    throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to apply label to task (Retried ${retry_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries} times)`);
                }
                throw labelError;
            }
        }
        // Fetch the updated task to show current labels
        const task = await client.tasks.getTask(args.id);
        const response = (0, response_factory_1.createSimpleResponse)('apply-label', `Label${labelIds.length > 1 ? 's' : ''} applied to task successfully`, { task }, { metadata: { affectedFields: ['labels'] } });
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                },
            ],
        };
    }
    catch (error) {
        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to apply labels to task: ${error instanceof Error ? error.message : String(error)}`);
    }
}
/**
 * Remove labels from a task
 */
async function removeLabels(args) {
    try {
        if (!args.id) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for remove-label operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        if (!args.labels || args.labels.length === 0) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'At least one label id is required to remove');
        }
        // Validate label IDs
        args.labels.forEach((id) => (0, validation_1.validateId)(id, 'label ID'));
        const client = await (0, client_1.getClientFromContext)();
        const taskId = args.id;
        const labelIds = args.labels;
        // Remove labels from the task with retry logic
        for (const labelId of labelIds) {
            try {
                await (0, retry_1.withRetry)(() => client.tasks.removeLabelFromTask(taskId, labelId), {
                    ...retry_1.RETRY_CONFIG.AUTH_ERRORS,
                    shouldRetry: (error) => (0, auth_error_handler_1.isAuthenticationError)(error),
                });
            }
            catch (removeError) {
                // Check if it's an auth error after retries
                if ((0, auth_error_handler_1.isAuthenticationError)(removeError)) {
                    throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to remove label from task (Retried ${retry_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries} times)`);
                }
                throw removeError;
            }
        }
        // Fetch the updated task to show current labels
        const task = await client.tasks.getTask(args.id);
        const response = (0, response_factory_1.createSimpleResponse)('remove-label', `Label${labelIds.length > 1 ? 's' : ''} removed from task successfully`, { task }, { metadata: { affectedFields: ['labels'] } });
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                },
            ],
        };
    }
    catch (error) {
        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to remove labels from task: ${error instanceof Error ? error.message : String(error)}`);
    }
}
/**
 * List labels of a task
 */
async function listTaskLabels(args) {
    try {
        if (args.id === undefined) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for list-labels operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        const client = await (0, client_1.getClientFromContext)();
        // Fetch the task to get current labels
        const task = await client.tasks.getTask(args.id);
        const labels = task.labels || [];
        const minimalTask = {
            ...(task.id !== undefined && { id: task.id }),
            title: task.title,
        };
        const response = (0, response_factory_1.createSimpleResponse)('list-labels', `Task has ${labels.length} label(s)`, { task: { ...minimalTask, labels: labels } }, { metadata: { count: labels.length } });
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                },
            ],
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to list task labels: ${error instanceof Error ? error.message : String(error)}`);
    }
}
//# sourceMappingURL=labels.js.map