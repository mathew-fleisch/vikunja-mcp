"use strict";
/**
 * Task Relations Tool
 * Handles task relation operations: relate, unrelate, relations
 * Replaces monolithic tasks tool with focused individual tool
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTaskRelationsTool = registerTaskRelationsTool;
const zod_1 = require("zod");
const types_1 = require("../types");
const client_1 = require("../client");
const logger_1 = require("../utils/logger");
const error_handler_1 = require("../utils/error-handler");
const tasks_relations_1 = require("../tools/tasks-relations");
/**
 * Register task relations tool
 */
function registerTaskRelationsTool(server, authManager, clientFactory) {
    server.tool('vikunja_task_relations', 'Manage task relationships: relate tasks, unrelate tasks, list relations', {
        operation: zod_1.z.enum(['relate', 'unrelate', 'relations']),
        // Task identification
        id: zod_1.z.number(),
        otherTaskId: zod_1.z.number().optional(),
        relationKind: zod_1.z.enum([
            'unknown',
            'subtask',
            'parenttask',
            'related',
            'duplicateof',
            'duplicates',
            'blocking',
            'blocked',
            'precedes',
            'follows',
            'copiedfrom',
            'copiedto',
        ]).optional(),
    }, async (args) => {
        try {
            logger_1.logger.debug('Executing task relations tool', {
                operation: args.operation,
                taskId: args.id,
                otherTaskId: args.otherTaskId,
                relationKind: args.relationKind
            });
            // Check authentication
            if (!authManager.isAuthenticated()) {
                throw (0, error_handler_1.createAuthRequiredError)('access task relation operations');
            }
            // Set the client factory for this request if provided
            if (clientFactory) {
                await (0, client_1.setGlobalClientFactory)(clientFactory);
            }
            // Test client connection
            await (0, client_1.getClientFromContext)();
            // Use the existing relation handler
            return (0, tasks_relations_1.handleRelationSubcommands)({
                subcommand: args.operation,
                id: args.id,
                otherTaskId: args.otherTaskId,
                relationKind: args.relationKind,
            });
        }
        catch (error) {
            if (error instanceof types_1.MCPError) {
                throw error;
            }
            throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, `Task relation operation error: ${error instanceof Error ? error.message : String(error)}`);
        }
    });
}
//# sourceMappingURL=task-relations.js.map