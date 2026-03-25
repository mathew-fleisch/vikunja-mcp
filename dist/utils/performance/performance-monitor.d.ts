/**
 * Performance monitoring and metrics collection for bulk operations
 * Tracks throughput, latency, and efficiency metrics
 */
export interface OperationMetrics {
    operationType: string;
    startTime: number;
    endTime?: number;
    duration?: number;
    itemCount: number;
    successCount: number;
    failureCount: number;
    apiCallCount: number;
    cacheHits: number;
    cacheMisses: number;
    concurrencyLevel: number;
    metadata?: Record<string, unknown>;
}
export interface PerformanceStats {
    totalOperations: number;
    totalDuration: number;
    totalItems: number;
    totalApiCalls: number;
    totalCacheHits: number;
    totalCacheMisses: number;
    averageOperationDuration: number;
    averageItemsPerSecond: number;
    averageApiCallsPerOperation: number;
    cacheHitRatio: number;
    operationSuccessRate: number;
    peakConcurrency: number;
    operationsByType: Record<string, number>;
    recentPerformance: {
        last10Operations: OperationMetrics[];
        averageDurationLast10: number;
        throughputLast10: number;
    };
}
export interface PerformanceAlert {
    type: 'high_latency' | 'low_throughput' | 'high_failure_rate' | 'cache_inefficiency';
    message: string;
    severity: 'warning' | 'critical';
    metrics: Partial<OperationMetrics>;
    timestamp: number;
}
export declare class PerformanceMonitor {
    private operations;
    private alerts;
    private activeOperations;
    private readonly thresholds;
    /**
     * Start monitoring an operation
     */
    startOperation(operationId: string, operationType: string, itemCount: number, concurrencyLevel?: number, metadata?: Record<string, unknown>): void;
    /**
     * Update operation progress
     */
    updateOperation(operationId: string, updates: Partial<Pick<OperationMetrics, 'successCount' | 'failureCount' | 'apiCallCount' | 'cacheHits' | 'cacheMisses'>>): void;
    /**
     * Increment API call count for an operation
     */
    recordApiCall(operationId: string, count?: number): void;
    /**
     * Record cache hit for an operation
     */
    recordCacheHit(operationId: string, count?: number): void;
    /**
     * Record cache miss for an operation
     */
    recordCacheMiss(operationId: string, count?: number): void;
    /**
     * Complete operation monitoring and analyze performance
     */
    completeOperation(operationId: string): OperationMetrics | undefined;
    /**
     * Get comprehensive performance statistics
     */
    getStats(): PerformanceStats;
    /**
     * Get recent performance alerts
     */
    getAlerts(maxAge?: number): PerformanceAlert[];
    /**
     * Clear all alerts
     */
    clearAlerts(): void;
    /**
     * Export performance data for analysis
     */
    exportData(): {
        operations: OperationMetrics[];
        alerts: PerformanceAlert[];
        stats: PerformanceStats;
        exportTimestamp: number;
    };
    /**
     * Reset all performance data
     */
    reset(): void;
    /**
     * Analyze operation performance and generate alerts
     */
    private analyzePerformance;
    /**
     * Add performance alert
     */
    private addAlert;
    /**
     * Get empty stats structure
     */
    private getEmptyStats;
}
export declare const performanceMonitor: PerformanceMonitor;
export declare const monitorBulkOperation: <T>(operationType: string, itemCount: number, operation: () => Promise<T>, concurrencyLevel?: number) => Promise<T>;
export declare const recordPerformanceMetrics: (operationId: string, metrics: Partial<Pick<OperationMetrics, "successCount" | "failureCount" | "apiCallCount" | "cacheHits" | "cacheMisses">>) => void;
//# sourceMappingURL=performance-monitor.d.ts.map