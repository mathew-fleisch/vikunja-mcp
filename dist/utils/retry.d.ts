/**
 * Production-Ready Retry with Opossum Circuit Breaker
 * Replaces 374-line custom implementation with battle-tested patterns
 */
import CircuitBreaker from 'opossum';
/**
 * Simple circuit breaker registry for tracking and managing circuit breakers
 */
declare class CircuitBreakerRegistry {
    private breakers;
    register(name: string, breaker: CircuitBreaker): void;
    get(name: string): CircuitBreaker | undefined;
    resetAll(): Promise<void>;
    getAllStats(): Record<string, unknown>;
    getAllStatsSync(): Record<string, unknown>;
}
export declare const circuitBreakerRegistry: CircuitBreakerRegistry;
/**
 * Interface for errors that have code properties (like Node.js system errors)
 */
interface ErrorWithCode extends Error {
    code?: string;
    status?: number;
}
/**
 * Simple retry configuration using opossum's built-in capabilities
 */
export interface RetryOptions {
    maxRetries?: number;
    timeout?: number;
    resetTimeout?: number;
    errorThresholdPercentage?: number;
    volumeThreshold?: number;
    shouldRetry?: (error: Error | ErrorWithCode) => boolean;
    initialDelay?: number;
    backoffFactor?: number;
    maxDelay?: number;
}
/**
 * Simple circuit breaker factory using opossum directly
 */
export declare function createCircuitBreaker<T>(operation: () => Promise<T>, name: string, options?: RetryOptions): CircuitBreaker;
/**
 * Execute operation with automatic retry and circuit breaking
 */
export declare function withRetry<T>(operation: () => Promise<T>, options?: RetryOptions): Promise<T>;
/**
 * Execute operation with named circuit breaker for stats
 */
export declare function withNamedRetry<T>(operation: () => Promise<T>, name: string, options?: RetryOptions): Promise<T>;
/**
 * Alias for withNamedRetry for backward compatibility
 */
export declare const withCircuitBreaker: typeof withNamedRetry;
/**
 * Get circuit breaker health stats
 */
export declare function getHealthStats(breaker: CircuitBreaker): CircuitBreaker.Stats;
/**
 * Check if error is retryable (basic implementation)
 */
export declare function isRetryableError(error: unknown): error is ErrorWithCode;
/**
 * Check if error is transient for circuit breaker purposes
 */
export declare function isTransientError(error: unknown): error is ErrorWithCode;
/**
 * Predefined retry configurations for different operation types
 */
export declare const RETRY_CONFIG: {
    readonly AUTH_ERRORS: {
        readonly maxRetries: 3;
        readonly initialDelay: 1000;
        readonly maxDelay: 10000;
        readonly backoffFactor: 2;
        readonly enableCircuitBreaker: true;
        readonly circuitBreakerName: "vikunja-auth-connect";
    };
    readonly NETWORK_ERRORS: {
        readonly maxRetries: 5;
        readonly initialDelay: 500;
        readonly maxDelay: 30000;
        readonly backoffFactor: 1.5;
        readonly enableCircuitBreaker: true;
        readonly circuitBreakerName: "vikunja-api-operations";
    };
    readonly TASK_OPERATIONS: {
        readonly maxRetries: 3;
        readonly initialDelay: 1000;
        readonly maxDelay: 15000;
        readonly backoffFactor: 2;
        readonly enableCircuitBreaker: true;
        readonly circuitBreakerName: "vikunja-task-create";
    };
    readonly BULK_OPERATIONS: {
        readonly maxRetries: 2;
        readonly initialDelay: 2000;
        readonly maxDelay: 20000;
        readonly backoffFactor: 1.5;
        readonly enableCircuitBreaker: true;
        readonly circuitBreakerName: "vikunja-bulk-operations";
    };
};
/**
 * Circuit breaker name constants for consistent naming across the application
 */
export declare const CIRCUIT_BREAKER_NAMES: {
    readonly AUTH_CONNECT: "vikunja-auth-connect";
    readonly AUTH_REFRESH: "vikunja-auth-refresh";
    readonly AUTH_STATUS: "vikunja-auth-status";
    readonly API_OPERATIONS: "vikunja-api-operations";
    readonly CLIENT_OPERATIONS: "vikunja-client-operations";
    readonly FILTER_OPERATIONS: "vikunja-filter-operations";
    readonly TASK_CREATE: "vikunja-task-create";
    readonly TASK_UPDATE: "vikunja-task-update";
    readonly TASK_DELETE: "vikunja-task-delete";
    readonly TASK_GET: "vikunja-task-get";
    readonly TASK_LIST: "vikunja-task-list";
    readonly TASK_RELATIONS: "vikunja-task-relations";
    readonly TASK_ASSIGNEES: "vikunja-task-assignees";
    readonly TASK_LABELS: "vikunja-task-labels";
    readonly PROJECT_CRUD: "vikunja-project-crud";
    readonly PROJECT_HIERARCHY: "vikunja-project-hierarchy";
    readonly PROJECT_SHARING: "vikunja-project-sharing";
    readonly BULK_OPERATIONS: "vikunja-bulk-operations";
    readonly BULK_IMPORT: "vikunja-bulk-import";
    readonly BULK_EXPORT: "vikunja-bulk-export";
};
/**
 * Execute task operations with task-specific circuit breaker
 */
export declare function withTaskRetry<T>(operation: () => Promise<T>, operationType: 'create' | 'update' | 'delete' | 'get', options?: RetryOptions): Promise<T>;
/**
 * Execute bulk operations with bulk-specific circuit breaker
 */
export declare function withBulkRetry<T>(operation: () => Promise<T>, operationType: 'import' | 'export', options?: RetryOptions): Promise<T>;
export {};
//# sourceMappingURL=retry.d.ts.map