/**
 * Assignee operations service
 * Handles core business logic for task assignee management
 */
import type { MinimalTask, TaskWithAssignees, Assignee } from '../../../types';
/**
 * Service for managing task assignee operations
 */
export declare const AssigneeOperationsService: {
    /**
     * Assign multiple users to a task
     */
    assignUsersToTask(taskId: number, assigneeIds: number[]): Promise<void>;
    /**
     * Remove multiple users from a task
     */
    removeUsersFromTask(taskId: number, userIds: number[]): Promise<void>;
    /**
     * Fetch task data to get current assignees
     */
    fetchTaskWithAssignees(taskId: number): Promise<TaskWithAssignees>;
    /**
     * Extract assignee information from task
     */
    extractAssignees(task: TaskWithAssignees): Assignee[];
    /**
     * Create minimal task representation with assignees
     */
    createMinimalTaskWithAssignees(task: TaskWithAssignees): MinimalTask;
};
//# sourceMappingURL=AssigneeOperationsService.d.ts.map