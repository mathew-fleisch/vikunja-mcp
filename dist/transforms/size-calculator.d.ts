/**
 * Size calculator for response monitoring
 * Provides accurate size estimation and reduction metrics for optimization tracking
 */
import type { TransformationResult, OptimizedResponse } from './base';
/**
 * Size metrics interface
 */
export interface SizeMetrics {
    originalSize: number;
    optimizedSize: number;
    reductionPercentage: number;
    reductionAbsolute: number;
    compressionRatio: number;
    fieldsReduced: number;
    bytesSavedPerField: number;
}
/**
 * Performance metrics for size calculation
 */
export interface PerformanceMetrics {
    calculationTimeMs: number;
    memoryUsageMB: number;
    fieldsProcessed: number;
    objectsProcessed: number;
    averageProcessingTimeMs: number;
}
/**
 * Size calculation result
 */
export interface SizeCalculationResult {
    metrics: SizeMetrics;
    performance: PerformanceMetrics;
    timestamp: string;
    breakdown: {
        byField: Record<string, {
            original: number;
            optimized: number;
            saved: number;
        }>;
        byCategory: Record<string, {
            original: number;
            optimized: number;
            saved: number;
        }>;
        byType: Record<string, {
            count: number;
            size: number;
            averageSize: number;
        }>;
    };
}
/**
 * Advanced size calculator with detailed metrics
 */
export declare class SizeCalculator {
    private calculationHistory;
    private maxHistorySize;
    /**
     * Calculate size metrics for a transformation result
     */
    calculateMetrics(result: TransformationResult): SizeCalculationResult;
    /**
     * Calculate size metrics for optimized response
     */
    calculateResponseMetrics(response: OptimizedResponse): SizeCalculationResult;
    /**
     * Analyze size breakdown by field, category, and type
     */
    private analyzeSizeBreakdown;
    /**
     * Analyze response breakdown
     */
    private analyzeResponseBreakdown;
    /**
     * Analyze individual object breakdown
     */
    private analyzeObjectBreakdown;
    /**
     * Get type name for value
     */
    private getValueType;
    /**
     * Get current memory usage in MB
     */
    private getMemoryUsage;
    /**
     * Add calculation result to history
     */
    private addToHistory;
    /**
     * Get calculation history
     */
    getHistory(): SizeCalculationResult[];
    /**
     * Get average metrics across all calculations
     */
    getAverageMetrics(): {
        averageReduction: number;
        averageCompressionRatio: number;
        totalFieldsProcessed: number;
        totalObjectsProcessed: number;
        totalBytesSaved: number;
    };
    /**
     * Clear calculation history
     */
    clearHistory(): void;
    /**
     * Generate performance report
     */
    generatePerformanceReport(): string;
}
/**
 * Default size calculator instance
 */
export declare const defaultSizeCalculator: SizeCalculator;
/**
 * Utility functions for quick size calculations
 */
export declare function calculateSizeMetrics(result: TransformationResult): SizeCalculationResult;
export declare function calculateResponseMetrics(response: OptimizedResponse): SizeCalculationResult;
/**
 * Quick size estimation
 */
export declare function estimateSize(value: unknown): number;
/**
 * Calculate reduction percentage
 */
export declare function calculateReduction(originalSize: number, optimizedSize: number): number;
//# sourceMappingURL=size-calculator.d.ts.map