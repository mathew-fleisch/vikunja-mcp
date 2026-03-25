"use strict";
/**
 * Task Comments Tool
 * Handles task comment operations: comment
 * Replaces monolithic tasks tool with focused individual tool
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTaskCommentsTool = registerTaskCommentsTool;
const zod_1 = require("zod");
const types_1 = require("../types");
const client_1 = require("../client");
const logger_1 = require("../utils/logger");
const error_handler_1 = require("../utils/error-handler");
const index_1 = require("../tools/tasks/comments/index");
/**
 * Register task comments tool
 */
function registerTaskCommentsTool(server, authManager, clientFactory) {
    server.tool('vikunja_task_comments', 'Manage task comments: add comments to tasks', {
        operation: zod_1.z.enum(['comment']),
        // Task and comment identification
        id: zod_1.z.number(),
        comment: zod_1.z.string(),
        commentId: zod_1.z.number().optional(),
    }, async (args) => {
        try {
            logger_1.logger.debug('Executing task comments tool', { operation: args.operation, taskId: args.id });
            // Check authentication
            if (!authManager.isAuthenticated()) {
                throw (0, error_handler_1.createAuthRequiredError)('access task comment operations');
            }
            // Set the client factory for this request if provided
            if (clientFactory) {
                await (0, client_1.setGlobalClientFactory)(clientFactory);
            }
            // Test client connection
            await (0, client_1.getClientFromContext)();
            switch (args.operation) {
                case 'comment':
                    return (0, index_1.handleComment)(args);
                default:
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Unknown operation: ${String(args.operation)}`);
            }
        }
        catch (error) {
            if (error instanceof types_1.MCPError) {
                throw error;
            }
            throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, `Task comment operation error: ${error instanceof Error ? error.message : String(error)}`);
        }
    });
}
//# sourceMappingURL=task-comments.js.map