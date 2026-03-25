/**
 * Error handling and fallback logic for bulk operations
 */
import type { Task, VikunjaClient } from 'node-vikunja';
import type { BulkUpdateArgs } from './BulkOperationValidator';
import type { BatchResult } from '../../../utils/performance/batch-processor';
/**
 * Handles fallback logic when bulk APIs fail
 */
export declare const bulkOperationErrorHandler: {
    /**
     * Handle bulk update fallback when main API fails
     */
    handleBulkUpdateFallback(args: BulkUpdateArgs, taskIds: number[], bulkError: Error): Promise<{
        content: Array<{
            type: "text";
            text: string;
        }>;
    }>;
    /**
     * Update a single task as part of fallback logic
     */
    updateIndividualTask(client: VikunjaClient, taskId: number, args: BulkUpdateArgs): Promise<Task>;
    /**
     * Handle fields that require separate API calls (assignees, labels)
     */
    handleSpecialFields(client: VikunjaClient, taskId: number, args: BulkUpdateArgs, _updatedTask: Task): Promise<void>;
    /**
     * Handle assignee updates with proper error handling
     */
    handleAssigneeUpdate(client: VikunjaClient, taskId: number, newAssigneeIds: number[]): Promise<void>;
    /**
     * Process update results and handle various failure scenarios
     */
    processUpdateResults(args: BulkUpdateArgs, taskIds: number[], updateResult: BatchResult<Task>): Promise<{
        content: Array<{
            type: "text";
            text: string;
        }>;
    }>;
    /**
     * Handle various types of update failures
     */
    handleUpdateFailures(args: BulkUpdateArgs, failures: Array<{
        index: number;
        error: unknown;
        originalItem: unknown;
    }>, successCount: number): void;
};
//# sourceMappingURL=BulkOperationErrorHandler.d.ts.map