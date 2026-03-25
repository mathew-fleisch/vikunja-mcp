"use strict";
/**
 * Comment response formatter service
 * Handles response formatting for comment operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentResponseFormatter = void 0;
const types_1 = require("../../../types");
const response_factory_1 = require("../../../utils/response-factory");
/**
 * Service for formatting comment operation responses
 */
exports.commentResponseFormatter = {
    /**
     * Format successful comment creation response
     */
    formatCreateCommentResponse(comment) {
        return {
            success: true,
            operation: 'comment',
            message: 'Comment added successfully',
            comment: comment,
            metadata: {
                timestamp: new Date().toISOString(),
            },
        };
    },
    /**
     * Format successful comment list response
     */
    formatListCommentsResponse(comments) {
        return {
            success: true,
            operation: 'list',
            message: `Found ${comments.length} comments`,
            comments: comments,
            metadata: {
                timestamp: new Date().toISOString(),
                count: comments.length,
            },
        };
    },
    /**
     * Format MCP response wrapper
     */
    formatMcpResponse(response) {
        // Handle metadata properly to avoid type issues
        const safeMetadata = {
            timestamp: response.metadata?.timestamp || new Date().toISOString(),
            ...(response.metadata?.count !== undefined ? { count: response.metadata.count } : {}),
            ...(response.metadata?.affectedFields ? { affectedFields: response.metadata.affectedFields } : {}),
            // Convert previousState to proper Record<string, unknown> if it exists
            ...(response.metadata?.previousState && typeof response.metadata.previousState === 'object' && response.metadata.previousState !== null
                ? { previousState: response.metadata.previousState }
                : {})
        };
        // Create proper AORP response instead of casting StandardTaskResponse
        const aorpResponse = (0, types_1.createStandardResponse)(response.operation || 'unknown', response.message || 'Operation completed', response, safeMetadata);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(aorpResponse), // Format AORP response as markdown
                },
            ],
        };
    }
};
//# sourceMappingURL=CommentResponseFormatter.js.map