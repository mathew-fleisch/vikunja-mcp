"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskCreationService = void 0;
const logger_1 = require("../utils/logger");
const types_1 = require("../types");
const auth_error_handler_1 = require("../utils/auth-error-handler");
/**
 * Converts TaskCreationData to a Task object compatible with node-vikunja API
 * This ensures type safety by properly mapping fields and handling optional properties
 */
function convertTaskCreationDataToTask(taskData) {
    // TaskCreationData is a subset of Task with all the required fields for API creation
    // The node-vikunja Task interface accepts these fields, making them compatible
    const convertedTask = {
        title: taskData.title,
        project_id: taskData.project_id,
    };
    // Only include optional fields if they are provided (undefined values are excluded)
    if (taskData.done !== undefined) {
        convertedTask.done = taskData.done;
    }
    if (taskData.priority !== undefined) {
        convertedTask.priority = taskData.priority;
    }
    if (taskData.percent_done !== undefined) {
        convertedTask.percent_done = taskData.percent_done;
    }
    if (taskData.description !== undefined) {
        convertedTask.description = taskData.description;
    }
    if (taskData.due_date !== undefined) {
        convertedTask.due_date = taskData.due_date;
    }
    if (taskData.start_date !== undefined) {
        convertedTask.start_date = taskData.start_date;
    }
    if (taskData.end_date !== undefined) {
        convertedTask.end_date = taskData.end_date;
    }
    if (taskData.hex_color !== undefined) {
        convertedTask.hex_color = taskData.hex_color;
    }
    if (taskData.repeat_after !== undefined) {
        convertedTask.repeat_after = taskData.repeat_after;
    }
    if (taskData.repeat_mode !== undefined) {
        // Only assign if it's a valid repeat_mode value
        const validMode = taskData.repeat_mode;
        if (['day', 'week', 'month', 'year'].includes(validMode)) {
            convertedTask.repeat_mode = validMode;
        }
    }
    return convertedTask;
}
/**
 * Service responsible for creating individual tasks with all associated entities
 * Handles complex API interactions, error handling, and field transformations
 */
class TaskCreationService {
    /**
     * Creates a single task with all associated labels, assignees, and other properties
     *
     * @param task - The task data to create
     * @param projectId - The project ID to create the task in
     * @param client - The Vikunja client instance
     * @param entityMaps - Resolved entity mappings for labels and users
     * @param catchErrors - Whether to catch errors and return them in TaskCreationResult (default: true)
     * @returns Promise<TaskCreationResult> - Result of the task creation operation
     */
    async createTask(task, projectId, client, entityMaps, catchErrors = true) {
        const warnings = [];
        try {
            const taskData = this.prepareTaskData(task, projectId);
            const createdTask = await this.createBaseTask(client, taskData, task.title);
            const labelWarnings = await this.handleLabelAssignment(client, createdTask, task, entityMaps.labelMap);
            warnings.push(...labelWarnings);
            const assigneeWarnings = await this.handleUserAssignment(client, createdTask, task, entityMaps.userMap, entityMaps.projectUsers);
            warnings.push(...assigneeWarnings);
            if (task.reminders && task.reminders.length > 0) {
                warnings.push(this.handleReminders(createdTask.id, task.reminders));
            }
            const result = {
                success: true,
                taskId: createdTask.id ?? 0,
                title: createdTask.title,
            };
            if (warnings.length > 0) {
                result.warnings = warnings;
            }
            return result;
        }
        catch (error) {
            // Let MCPErrors bubble up to be handled at the batch level
            if (error instanceof types_1.MCPError) {
                throw error;
            }
            // If catchErrors is true, return error in result; otherwise, let it bubble up
            if (catchErrors) {
                return {
                    success: false,
                    title: task.title,
                    error: error instanceof Error ? error.message : 'Unknown error',
                };
            }
            else {
                throw error;
            }
        }
    }
    /**
     * Prepares task data for API submission
     *
     * @param task - The imported task
     * @param projectId - The target project ID
     * @returns Formatted task data for the API
     */
    prepareTaskData(task, projectId) {
        const taskData = {
            project_id: projectId,
            title: task.title,
            done: task.done || false,
            priority: task.priority || 0,
            percent_done: task.percentDone || 0,
        };
        // Only add description if it's not undefined
        if (task.description !== undefined) {
            taskData.description = task.description;
        }
        // Handle dates
        if (task.dueDate)
            taskData.due_date = task.dueDate;
        if (task.startDate)
            taskData.start_date = task.startDate;
        if (task.endDate)
            taskData.end_date = task.endDate;
        if (task.hexColor)
            taskData.hex_color = task.hexColor;
        if (task.repeatAfter)
            taskData.repeat_after = task.repeatAfter;
        if (task.repeatMode !== undefined) {
            const repeatModes = ['day', 'week', 'month', 'year'];
            if (task.repeatMode >= 0 && task.repeatMode < repeatModes.length) {
                const repeatMode = repeatModes[task.repeatMode];
                if (repeatMode) {
                    taskData.repeat_mode = repeatMode;
                }
            }
        }
        return taskData;
    }
    /**
     * Creates the base task in Vikunja
     *
     * @param client - The Vikunja client
     * @param taskData - Prepared task data
     * @param taskTitle - Task title for error reporting
     * @returns Created task
     * @throws MCPError if creation fails or authentication error occurs
     */
    async createBaseTask(client, taskData, taskTitle) {
        try {
            // Safely convert TaskCreationData to Task interface expected by node-vikunja
            const taskForApi = convertTaskCreationDataToTask(taskData);
            return await client.tasks.createTask(taskData.project_id, taskForApi);
        }
        catch (error) {
            // Check if it's an authentication error
            if ((0, auth_error_handler_1.isAuthenticationError)(error)) {
                throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Authentication error while creating task "${taskTitle}". The token works for other endpoints but may have issues with batch operations. Original error: ${error instanceof Error ? error.message : String(error)}`);
            }
            throw error;
        }
    }
    /**
     * Handles label assignment for a created task
     *
     * @param client - The Vikunja client
     * @param createdTask - The task that was created
     * @param task - Original task data with labels
     * @param labelMap - Mapping of label names to IDs
     * @returns Array of warnings from label assignment
     */
    async handleLabelAssignment(client, createdTask, task, labelMap) {
        const warnings = [];
        if (!task.labels || task.labels.length === 0) {
            return warnings;
        }
        // First, check for labels that are not found
        const notFoundLabels = task.labels.filter((labelName) => !labelMap.has(labelName.toLowerCase()));
        if (notFoundLabels.length > 0) {
            logger_1.logger.warn('Some labels not found in project', {
                taskId: createdTask.id || 'unknown',
                requestedLabels: task.labels,
                notFoundLabels,
                availableLabels: Array.from(labelMap.keys()),
            });
            if (createdTask.id) {
                warnings.push(`Labels not found: ${notFoundLabels.join(', ')}`);
            }
        }
        // Get the label IDs that were found
        const labelIds = task.labels
            .map((labelName) => labelMap.get(labelName.toLowerCase()))
            .filter((id) => id !== undefined);
        if (labelIds.length > 0 && createdTask.id) {
            try {
                // Try to update labels
                const updateResult = await client.tasks.updateTaskLabels(createdTask.id, {
                    label_ids: labelIds,
                });
                // Verify the labels were actually assigned (API tokens may silently fail)
                const labelsActuallyAssigned = await this.verifyLabelAssignment(client, createdTask.id, labelIds);
                if (!labelsActuallyAssigned) {
                    // Label assignment silently failed (common with API tokens)
                    logger_1.logger.warn('Label assignment may have failed silently', {
                        taskId: createdTask.id,
                        labelIds,
                        labelNames: task.labels,
                        updateResult,
                    });
                    warnings.push(`Labels specified but not assigned (API token limitation). Consider using JWT authentication for label support.`);
                }
                else {
                    logger_1.logger.debug('Labels assigned and verified successfully', {
                        taskId: createdTask.id,
                        labelIds,
                        labelNames: task.labels,
                    });
                }
            }
            catch (labelError) {
                const warning = this.handleLabelAssignmentError(labelError, createdTask.id, task.labels);
                warnings.push(warning);
            }
        }
        return warnings;
    }
    /**
     * Verifies that labels were actually assigned to a task
     *
     * @param client - The Vikunja client
     * @param taskId - The task ID to verify
     * @param expectedLabelIds - Labels that should be assigned
     * @returns True if labels are actually assigned, false otherwise
     */
    async verifyLabelAssignment(client, taskId, expectedLabelIds) {
        try {
            const updatedTask = await client.tasks.getTask(taskId);
            if (updatedTask && updatedTask.labels && Array.isArray(updatedTask.labels)) {
                const assignedLabelIds = updatedTask.labels.map((l) => l.id);
                return expectedLabelIds.every((id) => assignedLabelIds.includes(id));
            }
            return false;
        }
        catch (verifyError) {
            // If we can't verify, assume it didn't work
            logger_1.logger.debug('Could not verify label assignment', {
                taskId,
                error: verifyError instanceof Error ? verifyError.message : String(verifyError),
            });
            return false;
        }
    }
    /**
     * Handles errors during label assignment
     *
     * @param labelError - The error that occurred
     * @param taskId - The task ID
     * @param labelNames - The label names that were being assigned
     * @returns Warning message
     */
    handleLabelAssignmentError(labelError, taskId, labelNames) {
        // Check if this is an authentication error
        if ((0, auth_error_handler_1.isAuthenticationError)(labelError)) {
            logger_1.logger.warn('Label assignment failed due to authentication issue', {
                taskId,
                labelNames,
                error: labelError instanceof Error ? labelError.message : (labelError?.message ?? 'Unknown error'),
            });
            return `Label assignment requires JWT authentication. Labels were not assigned.`;
        }
        else {
            logger_1.logger.error('Failed to assign labels to task', {
                taskId,
                labelNames,
                error: labelError instanceof Error ? labelError.message : (labelError?.message ?? 'Unknown error'),
            });
            return `Failed to assign labels: ${labelError instanceof Error ? labelError.message : 'Unknown error'}`;
        }
    }
    /**
     * Handles user assignment for a created task
     *
     * @param client - The Vikunja client
     * @param createdTask - The task that was created
     * @param task - Original task data with assignees
     * @param userMap - Mapping of usernames to IDs
     * @param projectUsers - List of available project users
     * @returns Array of warnings from user assignment
     */
    async handleUserAssignment(client, createdTask, task, userMap, projectUsers) {
        const warnings = [];
        if (!task.assignees || task.assignees.length === 0) {
            return warnings;
        }
        // Check if we have any users mapped (might be empty due to API issue)
        if (projectUsers.length === 0) {
            logger_1.logger.warn('Skipping assignees due to user fetch failure', {
                taskId: createdTask.id || 'unknown',
                assignees: task.assignees,
            });
            warnings.push('Assignees skipped due to user fetch failure (possible API authentication issue)');
            return warnings;
        }
        // Check for users that are not found first
        const notFoundUsers = task.assignees.filter((username) => !userMap.has(username.toLowerCase()));
        if (notFoundUsers.length > 0) {
            warnings.push(`Users not found: ${notFoundUsers.join(', ')}`);
        }
        // Get the user IDs that were found
        const userIds = task.assignees
            .map((username) => userMap.get(username.toLowerCase()))
            .filter((id) => id !== undefined);
        if (userIds.length > 0 && createdTask.id) {
            try {
                await client.tasks.bulkAssignUsersToTask(createdTask.id, {
                    user_ids: userIds,
                });
            }
            catch (assignError) {
                logger_1.logger.error('Failed to assign users to task', {
                    taskId: createdTask.id,
                    userIds,
                    assignees: task.assignees,
                    error: assignError instanceof Error ? assignError.message : String(assignError),
                });
                warnings.push(`Failed to assign users: ${assignError instanceof Error ? assignError.message : 'Unknown error'}`);
            }
        }
        return warnings;
    }
    /**
     * Handles reminders for a task (API limitation)
     *
     * @param taskId - The task ID
     * @param reminders - Array of reminder data
     * @returns Warning message about API limitation
     */
    handleReminders(taskId, reminders) {
        // Note: The API doesn't support adding reminders separately,
        // they need to be added during task creation
        // This is a limitation of the current implementation
        logger_1.logger.warn('Reminders cannot be added after task creation', {
            taskId: taskId || 'unknown',
            reminders,
        });
        return 'Reminders cannot be added after task creation (API limitation). Include them in the initial task data.';
    }
}
exports.TaskCreationService = TaskCreationService;
//# sourceMappingURL=TaskCreationService.js.map