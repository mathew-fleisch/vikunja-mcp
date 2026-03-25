"use strict";
/**
 * Performance optimization utilities for bulk operations
 * Core performance monitoring and batch processing capabilities
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.BULK_OPERATION_CONFIGS = exports.recordPerformanceMetrics = exports.monitorBulkOperation = exports.performanceMonitor = exports.PerformanceMonitor = exports.MEMORY_OPTIMIZED_CONFIG = exports.RATE_LIMITED_CONFIG = exports.HIGH_THROUGHPUT_CONFIG = exports.createOptimizedBatchProcessor = exports.BatchProcessor = void 0;
var batch_processor_1 = require("./batch-processor");
Object.defineProperty(exports, "BatchProcessor", { enumerable: true, get: function () { return batch_processor_1.BatchProcessor; } });
Object.defineProperty(exports, "createOptimizedBatchProcessor", { enumerable: true, get: function () { return batch_processor_1.createOptimizedBatchProcessor; } });
Object.defineProperty(exports, "HIGH_THROUGHPUT_CONFIG", { enumerable: true, get: function () { return batch_processor_1.HIGH_THROUGHPUT_CONFIG; } });
Object.defineProperty(exports, "RATE_LIMITED_CONFIG", { enumerable: true, get: function () { return batch_processor_1.RATE_LIMITED_CONFIG; } });
Object.defineProperty(exports, "MEMORY_OPTIMIZED_CONFIG", { enumerable: true, get: function () { return batch_processor_1.MEMORY_OPTIMIZED_CONFIG; } });
var performance_monitor_1 = require("./performance-monitor");
Object.defineProperty(exports, "PerformanceMonitor", { enumerable: true, get: function () { return performance_monitor_1.PerformanceMonitor; } });
Object.defineProperty(exports, "performanceMonitor", { enumerable: true, get: function () { return performance_monitor_1.performanceMonitor; } });
Object.defineProperty(exports, "monitorBulkOperation", { enumerable: true, get: function () { return performance_monitor_1.monitorBulkOperation; } });
Object.defineProperty(exports, "recordPerformanceMetrics", { enumerable: true, get: function () { return performance_monitor_1.recordPerformanceMetrics; } });
// Export predefined configurations for common use cases
exports.BULK_OPERATION_CONFIGS = {
    HIGH_THROUGHPUT: {
        batchOptions: {
            maxConcurrency: 8,
            batchSize: 15,
            enableMetrics: true,
            batchDelay: 0,
        },
        enableMonitoring: true,
    },
    RATE_LIMITED: {
        batchOptions: {
            maxConcurrency: 3,
            batchSize: 5,
            enableMetrics: true,
            batchDelay: 100,
        },
        enableMonitoring: true,
    },
    DEFAULT: {
        batchOptions: {
            maxConcurrency: 5,
            batchSize: 10,
            enableMetrics: true,
            batchDelay: 0,
        },
        enableMonitoring: true,
    },
};
//# sourceMappingURL=index.js.map