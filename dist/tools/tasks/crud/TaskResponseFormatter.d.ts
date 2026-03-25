/**
 * Task Response Formatter
 * Centralizes AORP response formatting logic for task operations
 */
import { type TaskResponseData, type TaskResponseMetadata, type AorpBuilderConfig } from '../../../types';
import type { AorpFactoryResult } from '../../../types';
/**
 * Creates an AORP response for task operations with optimized configuration
 */
export declare function createTaskResponse(operation: string, message: string, _data: TaskResponseData, _metadata?: TaskResponseMetadata, _verbosity?: string, // Parameter kept for backward compatibility but ignored
_useOptimizedFormat?: boolean, // Parameter kept for backward compatibility but ignored
_useAorp?: boolean, // Parameter kept for backward compatibility but ignored
_aorpConfig?: AorpBuilderConfig, _sessionId?: string): AorpFactoryResult;
/**
 * Creates an AORP error response for task operations
 */
export declare function createTaskErrorResponse(operation: string, error: Error | Record<string, unknown>, metadata?: TaskResponseMetadata): AorpFactoryResult;
//# sourceMappingURL=TaskResponseFormatter.d.ts.map