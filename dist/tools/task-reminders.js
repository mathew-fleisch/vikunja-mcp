"use strict";
/**
 * Task Reminders Tool
 * Handles task reminder operations: add-reminder, remove-reminder, list-reminders
 * Replaces monolithic tasks tool with focused individual tool
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTaskRemindersTool = registerTaskRemindersTool;
const zod_1 = require("zod");
const types_1 = require("../types");
const client_1 = require("../client");
const logger_1 = require("../utils/logger");
const error_handler_1 = require("../utils/error-handler");
const reminders_1 = require("../tools/tasks/reminders");
/**
 * Register task reminders tool
 */
function registerTaskRemindersTool(server, authManager, clientFactory) {
    server.tool('vikunja_task_reminders', 'Manage task reminders: add, remove, list reminders', {
        operation: zod_1.z.enum(['add-reminder', 'remove-reminder', 'list-reminders']),
        // Task and reminder identification
        id: zod_1.z.number(),
        reminderDate: zod_1.z.string().optional(),
        reminderId: zod_1.z.number().optional(),
    }, async (args) => {
        try {
            logger_1.logger.debug('Executing task reminders tool', { operation: args.operation, taskId: args.id, reminderId: args.reminderId });
            // Check authentication
            if (!authManager.isAuthenticated()) {
                throw (0, error_handler_1.createAuthRequiredError)('access task reminder operations');
            }
            // Set the client factory for this request if provided
            if (clientFactory) {
                await (0, client_1.setGlobalClientFactory)(clientFactory);
            }
            // Test client connection
            await (0, client_1.getClientFromContext)();
            switch (args.operation) {
                case 'add-reminder':
                    return (0, reminders_1.addReminder)({
                        id: args.id,
                        reminderDate: args.reminderDate || ''
                    });
                case 'remove-reminder':
                    return (0, reminders_1.removeReminder)({
                        id: args.id,
                        reminderId: args.reminderId || 0
                    });
                case 'list-reminders':
                    return (0, reminders_1.listReminders)(args);
                default:
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Unknown operation: ${String(args.operation)}`);
            }
        }
        catch (error) {
            if (error instanceof types_1.MCPError) {
                throw error;
            }
            throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, `Task reminder operation error: ${error instanceof Error ? error.message : String(error)}`);
        }
    });
}
//# sourceMappingURL=task-reminders.js.map