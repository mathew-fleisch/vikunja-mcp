/**
 * Task Filtering Orchestrator
 * Main service that coordinates all filtering operations for tasks
 */
import type { TaskListingArgs, TaskFilterExecutionResult } from '../types/filters';
import type { FilterValidationConfig } from '../../../types/filters';
import type { SimpleFilterStorage } from '../../../storage';
/**
 * Main orchestrator for task filtering operations
 * Coordinates validation, execution, and result processing
 */
export declare const TaskFilteringOrchestrator: {
    /**
     * Executes the complete task filtering workflow
     *
     * @param args - Task listing arguments including filters
     * @param storage - Storage interface for saved filters
     * @param config - Optional validation configuration
     * @returns Promise resolving to filtering result with metadata
     */
    executeTaskFiltering(args: TaskListingArgs, storage: SimpleFilterStorage, config?: FilterValidationConfig): Promise<TaskFilterExecutionResult>;
    /**
     * Validates task filtering parameters without executing the filtering
     * Useful for pre-validation or UI validation scenarios
     */
    validateTaskFiltering(args: TaskListingArgs, storage: SimpleFilterStorage, config?: FilterValidationConfig): Promise<{
        isValid: boolean;
        warnings: string[];
        errors: string[];
        memoryValidation: {
            isValid: boolean;
            warnings: string[];
            maxAllowed?: number;
        };
    }>;
    /**
     * Prepares filtering context information for debugging and monitoring
     */
    createFilteringContext(args: TaskListingArgs, result: TaskFilterExecutionResult): {
        input: {
            hasFilter: boolean;
            hasFilterId: boolean;
            projectId?: number;
            page?: number;
            perPage?: number;
            search?: string;
            sort?: string;
        };
        output: {
            taskCount: number;
            serverSideFilteringUsed: boolean;
            serverSideFilteringAttempted: boolean;
            clientSideFiltering: boolean;
            filteringNote: string;
            memoryInfo?: {
                actualCount: number;
                maxAllowed: number;
                estimatedMemoryMB: number;
            };
        };
        performance: {
            timestamp: string;
            processingTimeMs?: number;
        };
    };
    /**
     * Analyzes filtering performance and provides recommendations
     */
    analyzeFilteringPerformance(args: TaskListingArgs, result: TaskFilterExecutionResult): {
        isOptimal: boolean;
        recommendations: string[];
        issues: string[];
    };
};
//# sourceMappingURL=TaskFilteringOrchestrator.d.ts.map