/**
 * High-performance batch processor with controlled concurrency
 * Optimizes bulk operations by managing parallel execution with intelligent backpressure
 */
export interface BatchOptions {
    /**
     * Maximum number of concurrent operations (default: 5)
     * Higher values increase throughput but may overwhelm the API
     */
    maxConcurrency: number;
    /**
     * Batch size for each processing chunk (default: 10)
     * Balances memory usage with processing efficiency
     */
    batchSize: number;
    /**
     * Enable performance metrics collection (default: true)
     */
    enableMetrics: boolean;
    /**
     * Delay between batches in milliseconds (default: 0)
     * Useful for rate limiting or API throttling
     */
    batchDelay: number;
}
export interface BatchMetrics {
    totalItems: number;
    totalBatches: number;
    totalDuration: number;
    averageBatchDuration: number;
    successfulOperations: number;
    failedOperations: number;
    operationsPerSecond: number;
    concurrencyUtilization: number;
}
export interface BatchResult<T> {
    successful: T[];
    failed: Array<{
        index: number;
        error: unknown;
        originalItem: unknown;
    }>;
    metrics: BatchMetrics;
}
export declare class BatchProcessor {
    private readonly options;
    private activeOperations;
    private metrics;
    constructor(options?: Partial<BatchOptions>);
    /**
     * Process items in optimized batches with controlled concurrency
     */
    processBatches<TInput, TOutput>(items: TInput[], processor: (item: TInput, index: number) => Promise<TOutput>, options?: Partial<BatchOptions>): Promise<BatchResult<TOutput>>;
    /**
     * Process a single batch with controlled concurrency using semaphore pattern
     */
    private processBatchConcurrently;
    /**
     * Split items into batches with original indices preserved
     */
    private createBatches;
    /**
     * Calculate how efficiently concurrency was utilized
     */
    private calculateConcurrencyUtilization;
    /**
     * Get current processing statistics
     */
    getMetrics(): Partial<BatchMetrics> & {
        activeOperations: number;
    };
}
export declare const createOptimizedBatchProcessor: (options?: Partial<BatchOptions>) => BatchProcessor;
export declare const HIGH_THROUGHPUT_CONFIG: Partial<BatchOptions>;
export declare const RATE_LIMITED_CONFIG: Partial<BatchOptions>;
export declare const MEMORY_OPTIMIZED_CONFIG: Partial<BatchOptions>;
//# sourceMappingURL=batch-processor.d.ts.map