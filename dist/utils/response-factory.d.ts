/**
 * Simple Response Factory
 * Replaces 2,925-line AORP system with clean, direct response formatting
 */
import { type SimpleResponse } from './simple-response';
import type { ResponseMetadata } from '../types/responses';
import type { ResponseData } from '../types';
/**
 * Simple response metadata
 */
export interface SimpleResponseMetadata {
    /** Processing information */
    processing?: {
        /** Processing time in ms */
        processingTimeMs?: number;
        /** Operation context */
        operation?: string;
    };
    /** Timestamp */
    timestamp?: string;
    /** Success flag */
    success?: boolean;
    /** Error information */
    error?: {
        code: string;
        message: string;
    };
    /** Session ID */
    sessionId?: string;
    /** Additional metadata */
    [key: string]: unknown;
}
/**
 * Create a simple response (replaces createAorpResponse)
 * Direct replacement for AORP factory functions
 */
export declare function createSimpleResponse(operation: string, message: string, data?: ResponseData, options?: {
    success?: boolean;
    metadata?: ResponseMetadata;
    processingTimeMs?: number;
}): SimpleResponse;
/**
 * Format response for MCP (replaces AORP formatting)
 */
export declare function formatResponseForMcp(response: SimpleResponse): string;
/**
 * Create task response (replaces createTaskResponse)
 * Now handles flexible data for backward compatibility
 */
export declare function createTaskResponse(operation: string, message: string, data: {
    tasks?: ResponseData[];
} | ResponseData, metadata?: ResponseMetadata, sessionId?: string): SimpleResponse;
/**
 * Create error response (replaces createAorpErrorResponse)
 */
export declare function createSimpleErrorResponse(operation: string, message: string, errorCode?: string, metadata?: ResponseMetadata): SimpleResponse;
export { createTaskResponse as createStandardResponse };
export { createTaskResponse as createTaskAorpResponse };
export { createSimpleErrorResponse as createAorpErrorResponse };
export { formatResponseForMcp as formatAorpAsMarkdown };
export { createSimpleResponse as createAorpResponse };
export type { SimpleResponse } from './simple-response';
/**
 * Create AORP response from data (compatibility function)
 * Simple replacement for createAorpFromData
 */
export declare function createAorpFromData(operation: string, message: string, success?: boolean, details?: string): SimpleResponse;
export interface AorpBuilderConfig {
    confidenceMethod?: string;
    enableCaching?: boolean;
    maxCacheSize?: number;
    [key: string]: unknown;
}
export type AorpVerbosityLevel = 'minimal' | 'standard' | 'detailed';
export interface ComplexityFactors {
    dataComplexity: number;
    nestingLevel: number;
    itemCount: number;
    hasNestedArrays: boolean;
}
//# sourceMappingURL=response-factory.d.ts.map