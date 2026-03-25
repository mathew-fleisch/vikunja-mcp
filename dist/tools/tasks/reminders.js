"use strict";
/**
 * Reminder operations for tasks
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.addReminder = addReminder;
exports.removeReminder = removeReminder;
exports.listReminders = listReminders;
const types_1 = require("../../types");
const client_1 = require("../../client");
const validation_1 = require("./validation");
const response_factory_1 = require("../../utils/response-factory");
/**
 * Add a reminder to a task
 */
async function addReminder(args) {
    try {
        if (!args.id) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for add-reminder operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        if (!args.reminderDate) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'reminderDate is required for add-reminder operation');
        }
        (0, validation_1.validateDateString)(args.reminderDate, 'reminderDate');
        const client = await (0, client_1.getClientFromContext)();
        // Get current task to preserve existing reminders
        const currentTask = await client.tasks.getTask(args.id);
        // Transform reminders to the expected API format
        const existingReminders = (currentTask.reminders || []).map((reminder) => ({
            id: reminder.id,
            reminder_date: reminder.reminder_date,
        }));
        const newReminderFormatted = {
            id: 0, // New reminder, ID will be assigned by API
            reminder_date: args.reminderDate,
        };
        const updatedReminders = [
            ...existingReminders,
            newReminderFormatted,
        ];
        // Update task with new reminders array
        await client.tasks.updateTask(args.id, {
            ...currentTask,
            reminders: updatedReminders,
        });
        // Fetch updated task
        await client.tasks.getTask(args.id);
        // Create proper AORP response
        const aorpResult = (0, response_factory_1.createAorpFromData)('add-reminder', `Reminder added successfully for ${args.reminderDate}`, true, `Reminder added successfully for ${args.reminderDate}`);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(aorpResult),
                },
            ],
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to add reminder: ${error instanceof Error ? error.message : String(error)}`);
    }
}
/**
 * Remove a reminder from a task
 */
async function removeReminder(args) {
    try {
        if (!args.id) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for remove-reminder operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        if (!args.reminderId) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'reminderId is required for remove-reminder operation');
        }
        (0, validation_1.validateId)(args.reminderId, 'reminderId');
        const client = await (0, client_1.getClientFromContext)();
        // Get current task
        const currentTask = await client.tasks.getTask(args.id);
        if (!currentTask.reminders || currentTask.reminders.length === 0) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task has no reminders to remove');
        }
        // Filter out the reminder to be removed
        const updatedReminders = currentTask.reminders.filter((reminder) => reminder.id !== args.reminderId);
        if (updatedReminders.length === currentTask.reminders.length) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Reminder with id ${args.reminderId} not found in task`);
        }
        // Update task with filtered reminders
        await client.tasks.updateTask(args.id, {
            ...currentTask,
            reminders: updatedReminders,
        });
        // Fetch updated task
        await client.tasks.getTask(args.id);
        // Create proper AORP response
        const aorpResult = (0, response_factory_1.createAorpFromData)('remove-reminder', `Reminder ${args.reminderId} removed successfully`, true, `Reminder ${args.reminderId} removed successfully`);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(aorpResult),
                },
            ],
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to remove reminder: ${error instanceof Error ? error.message : String(error)}`);
    }
}
/**
 * List all reminders for a task
 */
async function listReminders(args) {
    try {
        if (!args.id) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for list-reminders operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        const client = await (0, client_1.getClientFromContext)();
        // Get task with reminders
        const task = await client.tasks.getTask(args.id);
        const reminders = task.reminders || [];
        // Create proper AORP response
        const aorpResult = (0, response_factory_1.createAorpFromData)('list-reminders', `Found ${reminders.length} reminder(s) for task "${task.title}"`, true, `Found ${reminders.length} reminder(s) for task "${task.title}"`);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(aorpResult),
                },
            ],
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to list reminders: ${error instanceof Error ? error.message : String(error)}`);
    }
}
//# sourceMappingURL=reminders.js.map