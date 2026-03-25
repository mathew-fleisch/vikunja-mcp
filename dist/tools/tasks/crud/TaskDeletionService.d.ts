/**
 * Task Deletion Service
 * Handles task deletion with graceful error handling and response formatting
 */
export interface DeleteTaskArgs {
    id?: number;
    sessionId?: string;
}
/**
 * Deletes a task with graceful error handling and informative response
 */
export declare function deleteTask(args: DeleteTaskArgs): Promise<{
    content: Array<{
        type: 'text';
        text: string;
    }>;
}>;
//# sourceMappingURL=TaskDeletionService.d.ts.map