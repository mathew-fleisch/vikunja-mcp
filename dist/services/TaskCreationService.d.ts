import type { TypedVikunjaClient } from '../types/node-vikunja-extended';
import type { ImportedTask } from '../parsers/InputParserFactory';
import type { EntityResolutionResult } from './EntityResolver';
/**
 * Result of a task creation operation
 */
export interface TaskCreationResult {
    success: boolean;
    taskId?: number;
    title: string;
    error?: string;
    warnings?: string[];
}
/**
 * Service responsible for creating individual tasks with all associated entities
 * Handles complex API interactions, error handling, and field transformations
 */
export declare class TaskCreationService {
    /**
     * Creates a single task with all associated labels, assignees, and other properties
     *
     * @param task - The task data to create
     * @param projectId - The project ID to create the task in
     * @param client - The Vikunja client instance
     * @param entityMaps - Resolved entity mappings for labels and users
     * @param catchErrors - Whether to catch errors and return them in TaskCreationResult (default: true)
     * @returns Promise<TaskCreationResult> - Result of the task creation operation
     */
    createTask(task: ImportedTask, projectId: number, client: TypedVikunjaClient, entityMaps: EntityResolutionResult, catchErrors?: boolean): Promise<TaskCreationResult>;
    /**
     * Prepares task data for API submission
     *
     * @param task - The imported task
     * @param projectId - The target project ID
     * @returns Formatted task data for the API
     */
    private prepareTaskData;
    /**
     * Creates the base task in Vikunja
     *
     * @param client - The Vikunja client
     * @param taskData - Prepared task data
     * @param taskTitle - Task title for error reporting
     * @returns Created task
     * @throws MCPError if creation fails or authentication error occurs
     */
    private createBaseTask;
    /**
     * Handles label assignment for a created task
     *
     * @param client - The Vikunja client
     * @param createdTask - The task that was created
     * @param task - Original task data with labels
     * @param labelMap - Mapping of label names to IDs
     * @returns Array of warnings from label assignment
     */
    private handleLabelAssignment;
    /**
     * Verifies that labels were actually assigned to a task
     *
     * @param client - The Vikunja client
     * @param taskId - The task ID to verify
     * @param expectedLabelIds - Labels that should be assigned
     * @returns True if labels are actually assigned, false otherwise
     */
    private verifyLabelAssignment;
    /**
     * Handles errors during label assignment
     *
     * @param labelError - The error that occurred
     * @param taskId - The task ID
     * @param labelNames - The label names that were being assigned
     * @returns Warning message
     */
    private handleLabelAssignmentError;
    /**
     * Handles user assignment for a created task
     *
     * @param client - The Vikunja client
     * @param createdTask - The task that was created
     * @param task - Original task data with assignees
     * @param userMap - Mapping of usernames to IDs
     * @param projectUsers - List of available project users
     * @returns Array of warnings from user assignment
     */
    private handleUserAssignment;
    /**
     * Handles reminders for a task (API limitation)
     *
     * @param taskId - The task ID
     * @param reminders - Array of reminder data
     * @returns Warning message about API limitation
     */
    private handleReminders;
}
//# sourceMappingURL=TaskCreationService.d.ts.map