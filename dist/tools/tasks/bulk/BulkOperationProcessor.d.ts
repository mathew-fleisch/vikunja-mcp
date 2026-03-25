/**
 * Main orchestration for bulk operations
 */
import type { BatchResult } from '../../../utils/performance/batch-processor';
import type { Task, VikunjaClient } from 'node-vikunja';
import { type BulkUpdateArgs, type BulkDeleteArgs, type BulkCreateArgs, type BulkCreateTaskData } from './index';
/**
 * Main processor for all bulk operations
 */
export declare const BulkOperationProcessor: {
    /**
     * Bulk update tasks with fallback support
     */
    bulkUpdateTasks(args: BulkUpdateArgs): Promise<{
        content: Array<{
            type: "text";
            text: string;
        }>;
    }>;
    /**
     * Attempt the bulk update API first
     */
    attemptBulkUpdateAPI(args: BulkUpdateArgs, taskIds: number[], client: VikunjaClient): Promise<{
        content: Array<{
            type: "text";
            text: string;
        }>;
    }>;
    /**
     * Process the inconsistent bulk update API result
     */
    processBulkUpdateResult(args: BulkUpdateArgs, bulkUpdateResult: unknown): {
        updatedTasks: Task[];
        bulkUpdateSuccessful: boolean;
    };
    /**
     * Type guard to validate that an object is a valid Task
     */
    isValidTask(obj: unknown): obj is Task;
    /**
     * Verify that a task field has the expected value
     */
    verifyTaskFieldValue(task: Task, field: string, value: unknown): boolean;
    /**
     * Create the update response
     */
    createUpdateResponse(taskIds: number[], updatedTasks: Task[], field: string, fetchErrors: number): {
        content: Array<{
            type: "text";
            text: string;
        }>;
    };
    /**
     * Bulk delete tasks
     */
    bulkDeleteTasks(args: BulkDeleteArgs): Promise<{
        content: Array<{
            type: "text";
            text: string;
        }>;
    }>;
    /**
     * Process delete operation results
     */
    processDeleteResults(taskIds: number[], deletionResult: BatchResult<{
        taskId: number;
        deleted: boolean;
    }>, tasksToDelete: Task[]): {
        content: Array<{
            type: "text";
            text: string;
        }>;
    };
    /**
     * Bulk create tasks
     */
    bulkCreateTasks(args: BulkCreateArgs): Promise<{
        content: Array<{
            type: "text";
            text: string;
        }>;
    }>;
    /**
     * Create an individual task as part of bulk operation
     */
    createIndividualTask(client: VikunjaClient, projectId: number, taskData: BulkCreateTaskData, _index: number): Promise<Task>;
    /**
     * Handle post-creation operations (labels, assignees)
     */
    handleTaskPostCreation(client: VikunjaClient, taskId: number, taskData: BulkCreateTaskData): Promise<void>;
    /**
     * Process create operation results
     */
    processCreateResults(creationResult: BatchResult<Task>): {
        content: Array<{
            type: "text";
            text: string;
        }>;
    };
};
//# sourceMappingURL=BulkOperationProcessor.d.ts.map