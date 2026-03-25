/**
 * Simplified bulk operations for tasks (~250 lines)
 * Consolidates BulkOperationProcessor, BulkOperationErrorHandler, BulkOperationValidator, and BatchProcessorFactory
 */
import type { BulkUpdateArgs, BulkDeleteArgs, BulkCreateArgs, BulkCreateTaskData } from './bulk/BulkOperationValidator';
export type { BulkUpdateArgs, BulkDeleteArgs, BulkCreateArgs, BulkCreateTaskData };
export declare function bulkUpdateTasks(args: BulkUpdateArgs): Promise<{
    content: Array<{
        type: 'text';
        text: string;
    }>;
}>;
export declare function bulkDeleteTasks(args: BulkDeleteArgs): Promise<{
    content: Array<{
        type: 'text';
        text: string;
    }>;
}>;
export declare function bulkCreateTasks(args: BulkCreateArgs): Promise<{
    content: Array<{
        type: 'text';
        text: string;
    }>;
}>;
//# sourceMappingURL=bulk-operations-simplified.d.ts.map