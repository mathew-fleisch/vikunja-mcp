/**
 * Task Read Service
 * Handles task retrieval operations with comprehensive error handling
 */
export interface GetTaskArgs {
    id?: number;
    sessionId?: string;
}
/**
 * Retrieves a task by ID with comprehensive error handling
 */
export declare function getTask(args: GetTaskArgs): Promise<{
    content: Array<{
        type: 'text';
        text: string;
    }>;
}>;
//# sourceMappingURL=TaskReadService.d.ts.map