/**
 * Performance optimization utilities for bulk operations
 * Core performance monitoring and batch processing capabilities
 */
import type { BatchOptions } from './batch-processor';
export { BatchProcessor, createOptimizedBatchProcessor, HIGH_THROUGHPUT_CONFIG, RATE_LIMITED_CONFIG, MEMORY_OPTIMIZED_CONFIG, type BatchOptions, type BatchMetrics, type BatchResult, } from './batch-processor';
export { PerformanceMonitor, performanceMonitor, monitorBulkOperation, recordPerformanceMetrics, type OperationMetrics, type PerformanceStats, type PerformanceAlert, } from './performance-monitor';
export interface OptimizedBulkConfig {
    batchOptions?: Partial<BatchOptions>;
    enableMonitoring?: boolean;
    operationType?: string;
}
export declare const BULK_OPERATION_CONFIGS: {
    HIGH_THROUGHPUT: {
        batchOptions: {
            maxConcurrency: number;
            batchSize: number;
            enableMetrics: boolean;
            batchDelay: number;
        };
        enableMonitoring: boolean;
    };
    RATE_LIMITED: {
        batchOptions: {
            maxConcurrency: number;
            batchSize: number;
            enableMetrics: boolean;
            batchDelay: number;
        };
        enableMonitoring: boolean;
    };
    DEFAULT: {
        batchOptions: {
            maxConcurrency: number;
            batchSize: number;
            enableMetrics: boolean;
            batchDelay: number;
        };
        enableMonitoring: boolean;
    };
};
//# sourceMappingURL=index.d.ts.map