"use strict";
/**
 * Factory for creating and managing batch processors for bulk operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.batchProcessorFactory = void 0;
const batch_processor_1 = require("../../../utils/performance/batch-processor");
// Batch processors with optimized settings for different operation types
const updateBatchProcessor = new batch_processor_1.BatchProcessor({
    maxConcurrency: 5,
    batchSize: 10,
    enableMetrics: true,
    batchDelay: 0,
});
const deleteBatchProcessor = new batch_processor_1.BatchProcessor({
    maxConcurrency: 3,
    batchSize: 5,
    enableMetrics: true,
    batchDelay: 100,
});
const createBatchProcessor = new batch_processor_1.BatchProcessor({
    maxConcurrency: 8,
    batchSize: 15,
    enableMetrics: true,
    batchDelay: 0,
});
/**
 * Factory for selecting appropriate batch processor based on operation type
 */
exports.batchProcessorFactory = {
    /**
     * Get the appropriate batch processor for an operation type
     */
    getProcessor(operationType) {
        if (operationType.includes('delete')) {
            return deleteBatchProcessor;
        }
        if (operationType.includes('create')) {
            return createBatchProcessor;
        }
        return updateBatchProcessor;
    },
    /**
     * Process items in batches using the appropriate processor
     */
    async processBatches(items, processor, operationType) {
        const batchProcessor = this.getProcessor(operationType);
        return await batchProcessor.processBatches(items, processor);
    },
    /**
     * Get the create batch processor specifically
     */
    getCreateProcessor() {
        return createBatchProcessor;
    },
    /**
     * Get the update batch processor specifically
     */
    getUpdateProcessor() {
        return updateBatchProcessor;
    },
    /**
     * Get the delete batch processor specifically
     */
    getDeleteProcessor() {
        return deleteBatchProcessor;
    }
};
//# sourceMappingURL=BatchProcessorFactory.js.map