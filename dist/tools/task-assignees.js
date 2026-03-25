"use strict";
/**
 * Task Assignees Tool
 * Handles task assignment operations: assign, unassign, list-assignees
 * Replaces monolithic tasks tool with focused individual tool
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTaskAssigneesTool = registerTaskAssigneesTool;
const zod_1 = require("zod");
const types_1 = require("../types");
const client_1 = require("../client");
const logger_1 = require("../utils/logger");
const error_handler_1 = require("../utils/error-handler");
const index_1 = require("../tools/tasks/assignees/index");
/**
 * Register task assignees tool
 */
function registerTaskAssigneesTool(server, authManager, clientFactory) {
    server.tool('vikunja_task_assignees', 'Manage task assignments: assign users, unassign users, list assignees', {
        operation: zod_1.z.enum(['assign', 'unassign', 'list-assignees']),
        // Task and user identification
        id: zod_1.z.number(),
        assignees: zod_1.z.array(zod_1.z.number()).optional(),
    }, async (args) => {
        try {
            logger_1.logger.debug('Executing task assignees tool', { operation: args.operation, taskId: args.id, assigneeCount: args.assignees?.length });
            // Check authentication
            if (!authManager.isAuthenticated()) {
                throw (0, error_handler_1.createAuthRequiredError)('access task assignment operations');
            }
            // Set the client factory for this request if provided
            if (clientFactory) {
                await (0, client_1.setGlobalClientFactory)(clientFactory);
            }
            // Test client connection
            await (0, client_1.getClientFromContext)();
            switch (args.operation) {
                case 'assign':
                    return (0, index_1.assignUsers)({
                        id: args.id,
                        assignees: args.assignees || []
                    });
                case 'unassign':
                    return (0, index_1.unassignUsers)({
                        id: args.id,
                        assignees: args.assignees || []
                    });
                case 'list-assignees':
                    return (0, index_1.listAssignees)(args);
                default:
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Unknown operation: ${String(args.operation)}`);
            }
        }
        catch (error) {
            if (error instanceof types_1.MCPError) {
                throw error;
            }
            throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, `Task assignee operation error: ${error instanceof Error ? error.message : String(error)}`);
        }
    });
}
//# sourceMappingURL=task-assignees.js.map