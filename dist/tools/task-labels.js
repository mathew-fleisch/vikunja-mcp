"use strict";
/**
 * Task Labels Tool
 * Handles task label operations: apply-label, remove-label, list-labels
 * Replaces monolithic tasks tool with focused individual tool
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTaskLabelsTool = registerTaskLabelsTool;
const zod_1 = require("zod");
const types_1 = require("../types");
const client_1 = require("../client");
const logger_1 = require("../utils/logger");
const error_handler_1 = require("../utils/error-handler");
const labels_1 = require("../tools/tasks/labels");
/**
 * Register task labels tool
 */
function registerTaskLabelsTool(server, authManager, clientFactory) {
    server.tool('vikunja_task_labels', 'Manage task labels: apply, remove, list labels', {
        operation: zod_1.z.enum(['apply-label', 'remove-label', 'list-labels']),
        // Task and label identification
        id: zod_1.z.number(),
        labels: zod_1.z.array(zod_1.z.number()).optional(),
    }, async (args) => {
        try {
            logger_1.logger.debug('Executing task labels tool', { operation: args.operation, taskId: args.id, labelCount: args.labels?.length });
            // Check authentication
            if (!authManager.isAuthenticated()) {
                throw (0, error_handler_1.createAuthRequiredError)('access task label operations');
            }
            // Set the client factory for this request if provided
            if (clientFactory) {
                await (0, client_1.setGlobalClientFactory)(clientFactory);
            }
            // Test client connection
            await (0, client_1.getClientFromContext)();
            switch (args.operation) {
                case 'apply-label':
                    return (0, labels_1.applyLabels)({
                        id: args.id,
                        labels: args.labels || []
                    });
                case 'remove-label':
                    return (0, labels_1.removeLabels)({
                        id: args.id,
                        labels: args.labels || []
                    });
                case 'list-labels':
                    return (0, labels_1.listTaskLabels)(args);
                default:
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Unknown operation: ${String(args.operation)}`);
            }
        }
        catch (error) {
            if (error instanceof types_1.MCPError) {
                throw error;
            }
            throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, `Task label operation error: ${error instanceof Error ? error.message : String(error)}`);
        }
    });
}
//# sourceMappingURL=task-labels.js.map