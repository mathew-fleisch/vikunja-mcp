"use strict";
/**
 * Comment operations service
 * Handles core business logic for task comment management
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentOperationsService = void 0;
const client_1 = require("../../../client");
/**
 * Service for managing task comment operations
 */
exports.CommentOperationsService = {
    /**
     * Create a new comment on a task
     */
    async createComment(taskId, commentText) {
        const client = await (0, client_1.getClientFromContext)();
        return await client.tasks.createTaskComment(taskId, {
            task_id: taskId,
            comment: commentText,
        });
    },
    /**
     * Fetch all comments for a task
     */
    async fetchTaskComments(taskId) {
        const client = await (0, client_1.getClientFromContext)();
        return await client.tasks.getTaskComments(taskId);
    },
    /**
     * Get comment count from comments array
     */
    getCommentCount(comments) {
        return comments.length;
    },
};
//# sourceMappingURL=CommentOperationsService.js.map