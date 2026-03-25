"use strict";
/**
 * Comment operations for tasks
 * Refactored to use modular service architecture
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleComment = handleComment;
exports.removeComment = removeComment;
exports.listComments = listComments;
const types_1 = require("../../../types");
const CommentOperationsService_1 = require("./CommentOperationsService");
const CommentValidationService_1 = require("./CommentValidationService");
const CommentResponseFormatter_1 = require("./CommentResponseFormatter");
/**
 * Add a comment to a task or list task comments
 */
async function handleComment(args) {
    try {
        const { taskId, commentText } = CommentValidationService_1.commentValidationService.validateCommentInput(args);
        // If no comment text provided, list comments
        if (!CommentValidationService_1.commentValidationService.shouldCreateComment(commentText)) {
            const comments = await CommentOperationsService_1.CommentOperationsService.fetchTaskComments(taskId);
            // Format and return response
            const response = CommentResponseFormatter_1.commentResponseFormatter.formatListCommentsResponse(comments);
            return CommentResponseFormatter_1.commentResponseFormatter.formatMcpResponse(response);
        }
        // Create a new comment
        if (!commentText) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Comment text is required for comment creation');
        }
        const newComment = await CommentOperationsService_1.CommentOperationsService.createComment(taskId, commentText);
        // Format and return response
        const response = CommentResponseFormatter_1.commentResponseFormatter.formatCreateCommentResponse(newComment);
        return CommentResponseFormatter_1.commentResponseFormatter.formatMcpResponse(response);
    }
    catch (error) {
        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to handle comment: ${error instanceof Error ? error.message : String(error)}`);
    }
}
/**
 * Remove a comment from a task
 * Note: This functionality is not available in the current node-vikunja API
 */
function removeComment() {
    throw new types_1.MCPError(types_1.ErrorCode.NOT_IMPLEMENTED, 'Comment deletion is not currently supported by the node-vikunja API');
}
/**
 * List all comments for a task
 */
async function listComments(args) {
    try {
        const { taskId } = CommentValidationService_1.commentValidationService.validateListInput(args);
        const comments = await CommentOperationsService_1.CommentOperationsService.fetchTaskComments(taskId);
        // Format and return response
        const response = CommentResponseFormatter_1.commentResponseFormatter.formatListCommentsResponse(comments);
        return CommentResponseFormatter_1.commentResponseFormatter.formatMcpResponse(response);
    }
    catch (error) {
        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to list comments: ${error instanceof Error ? error.message : String(error)}`);
    }
}
//# sourceMappingURL=index.js.map