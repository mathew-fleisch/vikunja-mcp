/**
 * Simple Response Formatter
 * Replaces the over-engineered 2,925-line AORP system with direct, clean responses
 */
import type { ResponseMetadata } from '../types/responses';
import type { Task, Project, Label, User } from '../types/vikunja';
/**
 * Common data structures that can be passed to response formatters
 */
export interface ResponseData {
    /** Array of items with common identifiers */
    items?: Array<{
        id?: number | string;
        title?: string;
        name?: string;
        [key: string]: unknown;
    }>;
    /** Tasks collection */
    tasks?: Task[];
    /** Projects collection */
    projects?: Project[];
    /** Labels collection */
    labels?: Label[];
    /** Users collection */
    users?: User[];
    /** Generic key-value data */
    [key: string]: unknown;
}
/**
 * Individual data item that can be formatted for display
 */
export interface DataItem {
    id?: number | string;
    title?: string;
    name?: string;
    [key: string]: unknown;
}
/**
 * Simple response structure - replaces complex AORP system
 */
export interface SimpleResponse {
    /** Response content */
    content: string;
    /** Response metadata */
    metadata?: ResponseMetadata;
}
/**
 * Create a simple success response
 * Replaces complex AORP factory with direct formatting
 */
export declare function createSuccessResponse(operation: string, message: string, data?: ResponseData, metadata?: ResponseMetadata): SimpleResponse;
/**
 * Create a simple error response
 * Replaces complex AORP error handling with direct formatting
 */
export declare function createErrorResponse(operation: string, message: string, errorCode?: string, metadata?: ResponseMetadata): SimpleResponse;
/**
 * Format success message in clean markdown
 * Replaces complex AORP markdown formatting
 */
export declare function formatSuccessMessage(operation: string, message: string, data?: ResponseData, metadata?: Record<string, unknown>): string;
/**
 * Format error message in clean markdown
 * Replaces complex AORP error formatting
 */
export declare function formatErrorMessage(operation: string, message: string, errorCode: string, metadata?: ResponseMetadata): string;
/**
 * Format response as MCP content array
 * Direct replacement for AORP formatting
 */
export declare function formatMcpResponse(response: SimpleResponse): Array<{
    type: 'text';
    text: string;
}>;
//# sourceMappingURL=simple-response.d.ts.map