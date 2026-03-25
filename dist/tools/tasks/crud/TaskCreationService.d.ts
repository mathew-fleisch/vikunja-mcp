/**
 * Task Creation Service
 * Handles task creation with label/assignee management and rollback logic
 */
export interface CreateTaskArgs {
    projectId?: number;
    title?: string;
    description?: string;
    dueDate?: string;
    priority?: number;
    labels?: number[];
    assignees?: number[];
    repeatAfter?: number;
    repeatMode?: 'day' | 'week' | 'month' | 'year';
    sessionId?: string;
}
/**
 * Creates a new task with comprehensive error handling and rollback support
 */
export declare function createTask(args: CreateTaskArgs): Promise<{
    content: Array<{
        type: 'text';
        text: string;
    }>;
}>;
//# sourceMappingURL=TaskCreationService.d.ts.map