/**
 * Simplified Memory Protection using object-sizeof
 *
 * Replaces 531 lines of custom V8 modeling with professional library approach.
 * Uses object-sizeof library for accurate memory estimation.
 */
import type { Task } from 'node-vikunja';
/**
 * Interface for query parameters used in memory estimation
 */
interface QueryParams {
    [key: string]: string | number | boolean | string[] | number[] | undefined;
}
/**
 * Get the maximum allowed task count from environment or default
 */
export declare function getMaxTasksLimit(): number;
/**
 * Estimate memory usage for a single task using object-sizeof
 */
export declare function estimateTaskMemoryUsage(task?: Task): number;
/**
 * Estimate memory usage for multiple tasks
 */
export declare function estimateTasksMemoryUsage(tasks?: Task[]): number;
/**
 * Estimate memory usage for filter expressions and query parameters
 */
export declare function estimateFilterMemoryUsage(filterExpression?: string, queryParams?: QueryParams): number;
/**
 * Estimate complete operation memory usage
 */
export declare function estimateOperationMemoryUsage(options: {
    taskCount: number;
    filterExpression?: string;
    queryParams?: QueryParams;
    includeResponseOverhead?: boolean;
}): number;
/**
 * Enhanced task count validation with risk assessment
 */
export declare function validateTaskCountLimit(taskCount: number, sampleTask?: Task, _options?: {
    filterExpression?: string;
    operationType?: string;
}): {
    allowed: boolean;
    maxAllowed: number;
    estimatedMemoryMB: number;
    riskLevel: 'low' | 'medium' | 'high';
    warnings: string[];
    error?: string;
};
/**
 * Legacy task count validation (backward compatibility)
 */
export declare function validateTaskCountLimitLegacy(taskCount: number, sampleTask?: Task): {
    allowed: boolean;
    maxAllowed: number;
    estimatedMemoryMB: number;
    error?: string;
};
/**
 * Log memory usage information with warnings
 */
export declare function logMemoryUsage(operation: string, taskCount: number, estimatedMemory?: number): void;
/**
 * Create informative task limit exceeded message
 */
export declare function createTaskLimitExceededMessage(operation: string, requestedCount: number): string;
export {};
//# sourceMappingURL=memory.d.ts.map