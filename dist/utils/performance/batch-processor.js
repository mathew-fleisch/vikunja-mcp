"use strict";
/**
 * High-performance batch processor with controlled concurrency
 * Optimizes bulk operations by managing parallel execution with intelligent backpressure
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.MEMORY_OPTIMIZED_CONFIG = exports.RATE_LIMITED_CONFIG = exports.HIGH_THROUGHPUT_CONFIG = exports.createOptimizedBatchProcessor = exports.BatchProcessor = void 0;
const logger_1 = require("../logger");
const DEFAULT_OPTIONS = {
    maxConcurrency: 5,
    batchSize: 10,
    enableMetrics: true,
    batchDelay: 0,
};
class BatchProcessor {
    options;
    activeOperations = 0;
    metrics = {};
    constructor(options = {}) {
        this.options = { ...DEFAULT_OPTIONS, ...options };
    }
    /**
     * Process items in optimized batches with controlled concurrency
     */
    async processBatches(items, processor, options = {}) {
        const opts = { ...this.options, ...options };
        const startTime = Date.now();
        if (opts.enableMetrics) {
            this.metrics = {
                totalItems: items.length,
                totalBatches: Math.ceil(items.length / opts.batchSize),
                successfulOperations: 0,
                failedOperations: 0,
            };
        }
        const successful = [];
        const failed = [];
        const batchDurations = [];
        // Split items into batches
        const batches = this.createBatches(items, opts.batchSize);
        logger_1.logger.debug('Starting batch processing', {
            totalItems: items.length,
            batchCount: batches.length,
            batchSize: opts.batchSize,
            maxConcurrency: opts.maxConcurrency,
        });
        for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
            const batch = batches[batchIndex];
            if (!batch) {
                throw new Error(`Batch at index ${batchIndex} is undefined`);
            }
            const batchStartTime = Date.now();
            // Process batch with controlled concurrency
            const batchResults = await this.processBatchConcurrently(batch, processor, opts.maxConcurrency, batchIndex * opts.batchSize // base index for this batch
            );
            // Collect results
            for (const result of batchResults) {
                if (result.status === 'fulfilled') {
                    successful.push(result.value);
                    if (opts.enableMetrics)
                        this.metrics.successfulOperations = (this.metrics.successfulOperations || 0) + 1;
                }
                else {
                    failed.push(result.error);
                    if (opts.enableMetrics)
                        this.metrics.failedOperations = (this.metrics.failedOperations || 0) + 1;
                }
            }
            const batchDuration = Date.now() - batchStartTime;
            batchDurations.push(batchDuration);
            logger_1.logger.debug('Batch completed', {
                batchIndex,
                batchSize: batch.length,
                duration: batchDuration,
                successful: batchResults.filter(r => r.status === 'fulfilled').length,
                failed: batchResults.filter(r => r.status === 'rejected').length,
            });
            // Apply inter-batch delay if configured
            if (opts.batchDelay > 0 && batchIndex < batches.length - 1) {
                await new Promise(resolve => setTimeout(resolve, opts.batchDelay));
            }
        }
        const totalDuration = Date.now() - startTime;
        // Calculate final metrics
        const finalMetrics = {
            totalItems: items.length,
            totalBatches: batches.length,
            totalDuration,
            averageBatchDuration: batchDurations.length > 0
                ? batchDurations.reduce((a, b) => a + b, 0) / batchDurations.length
                : 0,
            successfulOperations: successful.length,
            failedOperations: failed.length,
            operationsPerSecond: totalDuration > 0 ? (successful.length + failed.length) / (totalDuration / 1000) : 0,
            concurrencyUtilization: this.calculateConcurrencyUtilization(batchDurations, opts.maxConcurrency),
        };
        if (opts.enableMetrics) {
            logger_1.logger.info('Batch processing completed', finalMetrics);
        }
        return {
            successful,
            failed,
            metrics: finalMetrics,
        };
    }
    /**
     * Process a single batch with controlled concurrency using semaphore pattern
     */
    async processBatchConcurrently(batch, processor, maxConcurrency, _baseIndex) {
        const semaphore = new Semaphore(maxConcurrency);
        const promises = batch.map(async ({ item, originalIndex }) => {
            await semaphore.acquire();
            this.activeOperations++;
            try {
                const result = await processor(item, originalIndex);
                return { status: 'fulfilled', value: result };
            }
            catch (error) {
                return {
                    status: 'rejected',
                    error: { index: originalIndex, error, originalItem: item },
                };
            }
            finally {
                this.activeOperations--;
                semaphore.release();
            }
        });
        return Promise.all(promises);
    }
    /**
     * Split items into batches with original indices preserved
     */
    createBatches(items, batchSize) {
        const batches = [];
        for (let i = 0; i < items.length; i += batchSize) {
            const batchItems = items.slice(i, i + batchSize).map((item, localIndex) => ({
                item,
                originalIndex: i + localIndex,
            }));
            batches.push(batchItems);
        }
        return batches;
    }
    /**
     * Calculate how efficiently concurrency was utilized
     */
    calculateConcurrencyUtilization(batchDurations, maxConcurrency) {
        if (batchDurations.length === 0)
            return 0;
        // Simple heuristic: if batches complete quickly relative to max concurrency,
        // we're likely utilizing concurrency well
        const avgDuration = batchDurations.reduce((a, b) => a + b, 0) / batchDurations.length;
        const idealDuration = avgDuration / maxConcurrency;
        return Math.min(1, idealDuration / avgDuration);
    }
    /**
     * Get current processing statistics
     */
    getMetrics() {
        return {
            ...this.metrics,
            activeOperations: this.activeOperations,
        };
    }
}
exports.BatchProcessor = BatchProcessor;
/**
 * Semaphore for controlling concurrency
 */
class Semaphore {
    permits;
    waitQueue = [];
    constructor(permits) {
        this.permits = permits;
    }
    async acquire() {
        if (this.permits > 0) {
            this.permits--;
            return;
        }
        return new Promise((resolve) => {
            this.waitQueue.push(resolve);
        });
    }
    release() {
        this.permits++;
        if (this.waitQueue.length > 0) {
            this.permits--;
            const resolve = this.waitQueue.shift();
            if (resolve) {
                resolve();
            }
        }
    }
}
// Export convenience functions for common patterns
const createOptimizedBatchProcessor = (options) => new BatchProcessor(options);
exports.createOptimizedBatchProcessor = createOptimizedBatchProcessor;
exports.HIGH_THROUGHPUT_CONFIG = {
    maxConcurrency: 8,
    batchSize: 15,
    enableMetrics: true,
    batchDelay: 0,
};
exports.RATE_LIMITED_CONFIG = {
    maxConcurrency: 3,
    batchSize: 5,
    enableMetrics: true,
    batchDelay: 100,
};
exports.MEMORY_OPTIMIZED_CONFIG = {
    maxConcurrency: 4,
    batchSize: 8,
    enableMetrics: true,
    batchDelay: 50,
};
//# sourceMappingURL=batch-processor.js.map