/**
 * Project Response Formatter Module
 * Handles AORP response creation and formatting for project operations
 */
import type { ResponseMetadata } from '../../types/responses';
import type { AorpFactoryResult } from '../../types';
import type { Project } from 'node-vikunja';
/**
 * Creates an AORP response for project operations
 */
export declare function createProjectResponse(operation: string, message: string, _data: unknown, _metadata?: Partial<ResponseMetadata>, _verbosity?: string, _useOptimizedFormat?: boolean, _useAorp?: boolean): AorpFactoryResult;
/**
 * Creates a success response for project operations
 */
export declare function createProjectSuccessResponse(operation: string, data: unknown, options?: {
    message?: string;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
    metadata?: Partial<ResponseMetadata>;
}): AorpFactoryResult;
/**
 * Creates a project list response with pagination metadata
 */
export declare function createProjectListResponse(projects: unknown[], currentPage: number, totalPages: number, totalItems: number, options?: {
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}): AorpFactoryResult;
/**
 * Creates a project tree response with hierarchy metadata
 */
export declare function createProjectTreeResponse(treeData: unknown, depth: number, totalNodes: number, options?: {
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}): AorpFactoryResult;
/**
 * Creates a breadcrumb response for project hierarchy navigation
 */
export declare function createBreadcrumbResponse(breadcrumb: Project[], options?: {
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}): AorpFactoryResult;
//# sourceMappingURL=response-formatter.d.ts.map