"use strict";
/**
 * Task Creation Service
 * Handles task creation with label/assignee management and rollback logic
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTask = createTask;
const types_1 = require("../../../types");
const client_1 = require("../../../client");
const logger_1 = require("../../../utils/logger");
const auth_error_handler_1 = require("../../../utils/auth-error-handler");
const retry_1 = require("../../../utils/retry");
const error_handler_1 = require("../../../utils/error-handler");
const validation_1 = require("../../../utils/validation");
const constants_1 = require("../constants");
const validation_2 = require("../validation");
const TaskResponseFormatter_1 = require("./TaskResponseFormatter");
const response_factory_1 = require("../../../utils/response-factory");
/**
 * Creates a new task with comprehensive error handling and rollback support
 */
async function createTask(args) {
    try {
        // Validate required fields
        if (!args.projectId) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'projectId is required to create a task');
        }
        (0, validation_2.validateId)(args.projectId, 'projectId');
        if (!args.title) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'title is required to create a task');
        }
        // Sanitize and validate user inputs for comprehensive security
        const sanitizedTitle = (0, validation_1.sanitizeString)(args.title);
        // Preserve empty strings as they are valid descriptions
        const sanitizedDescription = args.description !== undefined ? (0, validation_1.sanitizeString)(args.description) : undefined;
        // Validate optional date fields
        if (args.dueDate) {
            (0, validation_2.validateDateString)(args.dueDate, 'dueDate');
        }
        // Validate assignee IDs upfront
        if (args.assignees && args.assignees.length > 0) {
            args.assignees.forEach((id) => (0, validation_2.validateId)(id, 'assignee ID'));
        }
        const client = await (0, client_1.getClientFromContext)();
        // Build the initial task object with sanitized values
        const newTask = {
            title: sanitizedTitle,
            project_id: args.projectId,
        };
        // Add optional fields with sanitized values
        if (sanitizedDescription !== undefined)
            newTask.description = sanitizedDescription;
        if (args.dueDate !== undefined)
            newTask.due_date = args.dueDate;
        if (args.priority !== undefined)
            newTask.priority = args.priority;
        // Handle repeat configuration
        if (args.repeatAfter !== undefined || args.repeatMode !== undefined) {
            const repeatConfig = (0, validation_2.convertRepeatConfiguration)(args.repeatAfter, args.repeatMode);
            if (repeatConfig.repeat_after !== undefined)
                newTask.repeat_after = repeatConfig.repeat_after;
            if (repeatConfig.repeat_mode !== undefined) {
                // Use index signature to bypass type mismatch - API expects number but node-vikunja types expect string
                newTask.repeat_mode = repeatConfig.repeat_mode;
            }
        }
        // Create the base task
        const createdTask = await client.tasks.createTask(args.projectId, newTask);
        // Track creation state for potential rollback
        const creationState = {
            createdTask,
            labelsAdded: false,
            assigneesAdded: false
        };
        try {
            // Add labels if provided
            if (args.labels && args.labels.length > 0 && createdTask.id) {
                await addLabelsToTask(client, createdTask.id, args.labels);
                creationState.labelsAdded = true;
            }
            // Add assignees if provided
            if (args.assignees && args.assignees.length > 0 && createdTask.id) {
                await addAssigneesToTask(client, createdTask.id, args.assignees);
                creationState.assigneesAdded = true;
            }
        }
        catch (updateError) {
            // Attempt to clean up the partially created task
            await rollbackTaskCreation(client, creationState, updateError);
            // The rollback function will re-throw the original error with context
        }
        // Fetch the complete task with labels and assignees
        const completeTask = createdTask.id ? await client.tasks.getTask(createdTask.id) : createdTask;
        const response = (0, TaskResponseFormatter_1.createTaskResponse)('create-task', 'Task created successfully', { task: completeTask }, {
            timestamp: new Date().toISOString(),
            projectId: args.projectId,
            labelsAdded: args.labels ? args.labels.length > 0 : false,
            assigneesAdded: args.assignees ? args.assignees.length > 0 : false,
        }, undefined, // verbosity (ignored - using standard AORP)
        undefined, // useOptimizedFormat (ignored - using standard AORP)
        undefined, // useAorp (ignored - always using AORP)
        undefined, // aorpConfig (using auto-generated)
        args.sessionId);
        logger_1.logger.debug('Tasks tool response', {
            subcommand: 'create',
            taskId: completeTask.id,
        });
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
            throw (0, error_handler_1.handleFetchError)(error, 'create task');
        }
        // Use standardized error transformation for all other errors
        throw (0, error_handler_1.transformApiError)(error, 'Failed to create task');
    }
}
/**
 * Adds labels to a task with retry logic for authentication errors
 */
async function addLabelsToTask(client, taskId, labelIds) {
    try {
        await (0, retry_1.withRetry)(() => client.tasks.updateTaskLabels(taskId, {
            label_ids: labelIds,
        }), {
            ...retry_1.RETRY_CONFIG.AUTH_ERRORS,
            shouldRetry: (error) => (0, auth_error_handler_1.isAuthenticationError)(error)
        });
    }
    catch (labelError) {
        // Check if it's an auth error after retries
        if ((0, auth_error_handler_1.isAuthenticationError)(labelError)) {
            throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `${constants_1.AUTH_ERROR_MESSAGES.LABEL_CREATE} (Retried ${retry_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries} times). Task ID: ${taskId}`);
        }
        throw labelError;
    }
}
/**
 * Adds assignees to a task with retry logic for authentication errors
 */
async function addAssigneesToTask(client, taskId, assigneeIds) {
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
            throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `${constants_1.AUTH_ERROR_MESSAGES.ASSIGNEE_CREATE} (Retried ${retry_1.RETRY_CONFIG.AUTH_ERRORS.maxRetries} times). Task ID: ${taskId}`);
        }
        throw assigneeError;
    }
}
/**
 * Attempts to roll back a partially created task and throws enhanced error context
 */
async function rollbackTaskCreation(client, creationState, originalError) {
    // Attempt to clean up the partially created task
    let rollbackSucceeded = false;
    if (creationState.createdTask.id) {
        try {
            await client.tasks.deleteTask(creationState.createdTask.id);
            rollbackSucceeded = true;
        }
        catch (deleteError) {
            // Log the cleanup failure but throw the original error
            logger_1.logger.error('Failed to clean up partially created task:', deleteError);
        }
    }
    // Re-throw the original error with context
    const errorMessage = `Failed to complete task creation: ${originalError instanceof Error ? originalError.message : String(originalError)}. ${rollbackSucceeded
        ? 'Task was successfully rolled back.'
        : 'Task rollback also failed - manual cleanup may be required.'}`;
    throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, errorMessage, {
        vikunjaError: {
            taskId: creationState.createdTask.id,
            partiallyCreated: true,
            labelsAdded: creationState.labelsAdded,
            assigneesAdded: creationState.assigneesAdded,
            rollbackSucceeded,
        },
    });
}
//# sourceMappingURL=TaskCreationService.js.map