/**
 * Factory for creating and managing batch processors for bulk operations
 */
import { BatchProcessor, type BatchResult } from '../../../utils/performance/batch-processor';
/**
 * Factory for selecting appropriate batch processor based on operation type
 */
export declare const batchProcessorFactory: {
    /**
     * Get the appropriate batch processor for an operation type
     */
    getProcessor(operationType: string): BatchProcessor;
    /**
     * Process items in batches using the appropriate processor
     */
    processBatches<T>(items: number[], processor: (item: number, index: number) => Promise<T>, operationType: string): Promise<BatchResult<T>>;
    /**
     * Get the create batch processor specifically
     */
    getCreateProcessor(): BatchProcessor;
    /**
     * Get the update batch processor specifically
     */
    getUpdateProcessor(): BatchProcessor;
    /**
     * Get the delete batch processor specifically
     */
    getDeleteProcessor(): BatchProcessor;
};
//# sourceMappingURL=BatchProcessorFactory.d.ts.map