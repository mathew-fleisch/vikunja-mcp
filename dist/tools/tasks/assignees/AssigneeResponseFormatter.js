"use strict";
/**
 * Assignee response formatter service
 * Handles response formatting for assignee operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssigneeResponseFormatter = void 0;
const types_1 = require("../../../types");
const response_factory_1 = require("../../../utils/response-factory");
/**
 * Service for formatting assignee operation responses
 */
exports.AssigneeResponseFormatter = {
    /**
     * Format successful assign operation response
     */
    formatAssignResponse(task) {
        return {
            success: true,
            operation: 'assign',
            message: 'Users assigned to task successfully',
            task: task,
            metadata: {
                timestamp: new Date().toISOString(),
                affectedFields: ['assignees'],
            },
        };
    },
    /**
     * Format successful unassign operation response
     */
    formatUnassignResponse(task) {
        return {
            success: true,
            operation: 'unassign',
            message: 'Users removed from task successfully',
            task: task,
            metadata: {
                timestamp: new Date().toISOString(),
                affectedFields: ['assignees'],
            },
        };
    },
    /**
     * Format list assignees operation response
     */
    formatListAssigneesResponse(minimalTask, assigneeCount) {
        return {
            success: true,
            operation: 'get',
            message: `Task has ${assigneeCount} assignee(s)`,
            task: minimalTask,
            metadata: {
                timestamp: new Date().toISOString(),
                count: assigneeCount,
            },
        };
    },
    /**
     * Format MCP response wrapper
     */
    formatMcpResponse(response) {
        // Create proper AORP response instead of casting StandardTaskResponse
        const metadata = {
            timestamp: response.metadata?.timestamp || new Date().toISOString(),
            ...(response.metadata?.count !== undefined ? { count: response.metadata.count } : {}),
            ...(response.metadata?.affectedFields ? { affectedFields: response.metadata.affectedFields } : {}),
            // Convert previousState to proper Record<string, unknown> if it exists
            ...(response.metadata?.previousState && typeof response.metadata.previousState === 'object' && response.metadata.previousState !== null
                ? { previousState: response.metadata.previousState }
                : {})
        };
        const aorpResponse = (0, types_1.createStandardResponse)(response.operation || 'unknown', response.message || 'Operation completed', response, metadata);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(aorpResponse), // Format AORP response as markdown
                },
            ],
        };
    },
};
//# sourceMappingURL=AssigneeResponseFormatter.js.map