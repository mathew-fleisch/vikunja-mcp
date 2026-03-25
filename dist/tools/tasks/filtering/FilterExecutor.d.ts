/**
 * Filter execution engine for task filtering operations
 * Handles the execution of filters and applies additional post-processing
 */
import type { Task, GetTasksParams } from 'node-vikunja';
import type { FilterExpression } from '../../../types/filters';
import type { TaskListingArgs, TaskFilterExecutionResult } from '../types/filters';
import type { TaskFilterStorage, FilteringMetadata } from '../types/filters';
/**
 * Executes filtering operations on tasks with comprehensive error handling
 */
export declare const FilterExecutor: {
    /**
     * Executes task filtering with the provided parameters
     */
    executeFiltering(args: TaskListingArgs, filterExpression: FilterExpression | null, filterString: string | undefined, params: GetTasksParams, _storage: TaskFilterStorage): Promise<TaskFilterExecutionResult>;
    /**
     * Applies post-processing filters that aren't handled by the main filtering strategies
     */
    applyPostProcessingFilters(tasks: Task[], args: TaskListingArgs): Task[];
    /**
     * Creates filtering metadata for response formatting
     */
    createFilteringMetadata(filterString: string | undefined, serverSideFilteringUsed: boolean, serverSideFilteringAttempted: boolean, filteringNote: string): FilteringMetadata;
    /**
     * Prepares query parameters for API calls
     */
    prepareQueryParameters(args: TaskListingArgs): GetTasksParams;
    /**
     * Validates loaded tasks against memory constraints
     */
    validateLoadedTaskCount(tasks: Task[]): {
        isValid: boolean;
        warnings: string[];
        shouldThrow: boolean;
    };
};
//# sourceMappingURL=FilterExecutor.d.ts.map