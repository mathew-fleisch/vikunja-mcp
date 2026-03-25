"use strict";
/**
 * Task Read Service
 * Handles task retrieval operations with comprehensive error handling
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTask = getTask;
const index_1 = require("../../../index");
const validation_1 = require("../validation");
const TaskResponseFormatter_1 = require("./TaskResponseFormatter");
const response_factory_1 = require("../../../utils/response-factory");
/**
 * Retrieves a task by ID with comprehensive error handling
 */
async function getTask(args) {
    try {
        if (!args.id) {
            throw new index_1.MCPError(index_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for get operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        const client = await (0, index_1.getClientFromContext)();
        const task = await client.tasks.getTask(args.id);
        const response = (0, TaskResponseFormatter_1.createTaskResponse)('get-task', `Retrieved task "${task.title}"`, { task }, {
            timestamp: new Date().toISOString(),
            taskId: args.id,
        }, undefined, // verbosity (ignored)
        undefined, // useOptimizedFormat (ignored)
        undefined, // useAorp (ignored)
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
        if (error instanceof index_1.MCPError) {
            throw error;
        }
        // Handle fetch/connection errors with helpful guidance
        if (error instanceof Error && (error.message.includes('fetch failed') ||
            error.message.includes('ECONNREFUSED') ||
            error.message.includes('ENOTFOUND'))) {
            throw (0, index_1.handleFetchError)(error, 'get task');
        }
        // Use standardized error transformation for all other errors
        if (args.id) {
            throw (0, index_1.handleStatusCodeError)(error, 'get task', args.id, `Task with ID ${args.id} not found`);
        }
        throw (0, index_1.transformApiError)(error, 'Failed to get task');
    }
}
//# sourceMappingURL=TaskReadService.js.map