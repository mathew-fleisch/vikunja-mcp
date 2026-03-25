/**
 * BatchImportResponseFormatter - Handles formatting of batch import results
 *
 * This module is responsible for formatting the response text for batch import operations,
 * including success/failure summaries, warnings, errors, and authentication issues.
 *
 * Refactored from src/tools/batch-import.ts to improve separation of concerns and testability.
 */
export interface ImportResult {
    success: number;
    failed: number;
    errors: Array<{
        index: number;
        title: string;
        error: string;
    }>;
    createdTasks: Array<{
        id: number;
        title: string;
    }>;
    warnings?: Array<{
        taskId: number;
        title: string;
        warning: string;
    }>;
}
export interface FormatterOptions {
    userFetchFailedDueToAuth: boolean;
    hasAssignees: boolean;
}
/**
 * Formats batch import results into a user-friendly text response
 */
export declare class BatchImportResponseFormatter {
    /**
     * Format the complete batch import result
     *
     * @param result - The import result to format
     * @param userFetchFailedDueToAuth - Whether user fetching failed due to authentication
     * @param hasAssignees - Whether any tasks have assignees
     * @returns Formatted response text
     */
    formatResult(result: ImportResult, userFetchFailedDueToAuth?: boolean, hasAssignees?: boolean): string;
    /**
     * Format the success/failure summary section
     *
     * @param result - The import result
     * @returns Summary text
     */
    private formatSummary;
    /**
     * Format authentication warning if users couldn't be fetched
     *
     * @param userFetchFailedDueToAuth - Whether user fetching failed due to authentication
     * @param hasAssignees - Whether any tasks have assignees
     * @returns Authentication warning text or empty string
     */
    private formatAuthWarning;
    /**
     * Format the created tasks section
     *
     * @param result - The import result
     * @returns Created tasks text or empty string
     */
    private formatCreatedTasks;
    /**
     * Format the warnings section
     *
     * @param result - The import result
     * @returns Warnings text or empty string
     */
    private formatWarnings;
    /**
     * Format the errors section
     *
     * @param result - The import result
     * @returns Errors text or empty string
     */
    private formatErrors;
    /**
     * Format result using options object for convenience
     *
     * @param result - The import result
     * @param options - Formatting options
     * @returns Formatted response text
     */
    formatResultWithOptions(result: ImportResult, options: FormatterOptions): string;
}
//# sourceMappingURL=BatchImportResponseFormatter.d.ts.map