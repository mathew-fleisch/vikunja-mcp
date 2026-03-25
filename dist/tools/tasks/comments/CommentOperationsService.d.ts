/**
 * Comment operations service
 * Handles core business logic for task comment management
 */
import type { TaskComment } from '../../../types/vikunja';
/**
 * Service for managing task comment operations
 */
export declare const CommentOperationsService: {
    /**
     * Create a new comment on a task
     */
    createComment(taskId: number, commentText: string): Promise<TaskComment>;
    /**
     * Fetch all comments for a task
     */
    fetchTaskComments(taskId: number): Promise<TaskComment[]>;
    /**
     * Get comment count from comments array
     */
    getCommentCount(comments: TaskComment[]): number;
};
//# sourceMappingURL=CommentOperationsService.d.ts.map