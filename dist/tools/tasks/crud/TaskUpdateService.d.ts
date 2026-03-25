/**
 * Task Update Service
 * Handles task updates with field diffing and relationship management
 */
export interface UpdateTaskArgs {
    id?: number;
    title?: string;
    description?: string;
    dueDate?: string;
    priority?: number;
    done?: boolean;
    labels?: number[];
    assignees?: number[];
    repeatAfter?: number;
    repeatMode?: 'day' | 'week' | 'month' | 'year';
    sessionId?: string;
}
/**
 * Updates a task with comprehensive field diffing and relationship management
 */
export declare function updateTask(args: UpdateTaskArgs): Promise<{
    content: Array<{
        type: 'text';
        text: string;
    }>;
}>;
//# sourceMappingURL=TaskUpdateService.d.ts.map