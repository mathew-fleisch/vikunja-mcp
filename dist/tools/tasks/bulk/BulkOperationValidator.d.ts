/**
 * Validation and preprocessing utilities for bulk operations
 */
export interface BulkUpdateArgs {
    taskIds?: number[];
    field?: string;
    value?: unknown;
}
export interface BulkDeleteArgs {
    taskIds?: number[];
}
export interface BulkCreateTaskData {
    title: string;
    description?: string;
    dueDate?: string;
    priority?: number;
    labels?: number[];
    assignees?: number[];
    repeatAfter?: number;
    repeatMode?: 'day' | 'week' | 'month' | 'year';
}
export interface BulkCreateArgs {
    projectId?: number;
    tasks?: BulkCreateTaskData[];
}
/**
 * Validator for bulk update operations
 */
export declare const bulkOperationValidator: {
    /**
     * Validate bulk update arguments
     */
    validateBulkUpdate(args: BulkUpdateArgs): void;
    /**
     * Validate and preprocess field value for bulk update
     */
    preprocessFieldValue(args: BulkUpdateArgs): void;
    /**
     * Validate field and value constraints
     */
    validateFieldConstraints(args: BulkUpdateArgs): void;
    /**
     * Validate bulk delete arguments
     */
    validateBulkDelete(args: BulkDeleteArgs): void;
    /**
     * Validate bulk create arguments
     */
    validateBulkCreate(args: BulkCreateArgs): void;
};
//# sourceMappingURL=BulkOperationValidator.d.ts.map