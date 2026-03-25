/**
 * Filter validation for task filtering operations
 * Handles validation of filter expressions and task listing parameters
 */
import type { Task } from 'node-vikunja';
import type { FilterExpression } from '../../types/filters';
import type { TaskListingArgs, TaskFilterValidationConfig, TaskFilterStorage } from '../../tools/tasks/types/filters';
/**
 * Validates filter parameters for task listing operations
 */
export declare const FilterValidator: {
    /**
     * Validates and processes filter string or filter ID
     */
    validateAndParseFilter(args: TaskListingArgs, storage: TaskFilterStorage): Promise<{
        filterExpression: FilterExpression | null;
        filterString: string | undefined;
        validationWarnings: string[];
    }>;
    /**
     * Validates pagination and memory constraints
     */
    validateMemoryConstraints(args: TaskListingArgs, requestedPageSize: number): {
        isValid: boolean;
        warnings: string[];
        maxAllowed?: number;
    };
    /**
     * Validates the actual loaded task count against limits
     */
    validateLoadedTasks(actualTaskCount: number, sampleTask?: Task): {
        isValid: boolean;
        warnings: string[];
        shouldThrow: boolean;
        riskLevel?: "low" | "medium" | "high";
        estimatedMemoryMB?: number;
    };
    /**
     * Validates task listing arguments
     */
    validateTaskListingArgs(args: TaskListingArgs): string[];
    /**
     * Performs comprehensive validation of task filtering parameters
     */
    validateTaskFiltering(args: TaskListingArgs, storage: TaskFilterStorage, _config?: TaskFilterValidationConfig): Promise<{
        filterExpression: FilterExpression | null;
        filterString: string | undefined;
        validationWarnings: string[];
        memoryValidation: {
            isValid: boolean;
            warnings: string[];
            maxAllowed?: number;
        };
    }>;
};
//# sourceMappingURL=FilterValidator.d.ts.map