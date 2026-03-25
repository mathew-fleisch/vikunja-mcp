"use strict";
/**
 * Project Response Formatter Module
 * Handles AORP response creation and formatting for project operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProjectResponse = createProjectResponse;
exports.createProjectSuccessResponse = createProjectSuccessResponse;
exports.createProjectListResponse = createProjectListResponse;
exports.createProjectTreeResponse = createProjectTreeResponse;
exports.createBreadcrumbResponse = createBreadcrumbResponse;
const response_factory_1 = require("../../utils/response-factory");
/**
 * Creates an AORP response for project operations
 */
function createProjectResponse(operation, message, _data, _metadata = {}, _verbosity, _useOptimizedFormat, _useAorp) {
    // Default to standard verbosity if not specified
    const selectedVerbosity = 'standard';
    // Cast data to ResponseData for type compatibility
    const responseData = _data;
    // Use simple response format
    const simpleAorpResult = (0, response_factory_1.createAorpResponse)(operation, message, responseData, {
        success: true,
        metadata: {
            verbosity: selectedVerbosity,
        },
    });
    // Add transformation property for compatibility with AorpFactoryResult
    const mockOptimizedResponse = {
        success: true,
        operation,
        message,
        data: responseData,
        metadata: {
            timestamp: new Date().toISOString(),
        }
    };
    return {
        response: simpleAorpResult,
        transformation: {
            originalResponse: mockOptimizedResponse,
            context: {
                operation,
                success: true,
                dataSize: JSON.stringify(responseData).length,
                processingTime: 0,
                verbosity: selectedVerbosity,
                verbosityLevel: 'simple',
                complexityFactors: {
                    dataSize: JSON.stringify(responseData).length >= 1024,
                    hasWarnings: false,
                    hasErrors: false,
                    isBulkOperation: false,
                    isPartialSuccess: false,
                    custom: {}
                }
            },
            metrics: {
                aorpProcessingTime: 0,
                totalTime: 0
            }
        }
    };
}
/**
 * Creates a success response for project operations
 */
function createProjectSuccessResponse(operation, data, options = {}) {
    const { message = `${operation} operation completed successfully`, verbosity, useOptimizedFormat, useAorp, metadata = {} } = options;
    return createProjectResponse(operation, message, data, metadata, verbosity, useOptimizedFormat, useAorp);
}
/**
 * Creates a project list response with pagination metadata
 */
function createProjectListResponse(projects, currentPage, totalPages, totalItems, options = {}) {
    const metadata = {
        pagination: {
            page: currentPage,
            totalPages,
            totalItems,
            hasMore: currentPage < totalPages,
            nextPage: currentPage < totalPages ? currentPage + 1 : undefined,
            prevPage: currentPage > 1 ? currentPage - 1 : undefined,
        },
    };
    const projectWord = projects.length === 1 ? 'project' : 'projects';
    const message = `Retrieved ${projects.length} ${projectWord}`;
    return createProjectSuccessResponse('list_projects', projects, {
        message,
        ...options,
        metadata
    });
}
/**
 * Creates a project tree response with hierarchy metadata
 */
function createProjectTreeResponse(treeData, depth, totalNodes, options = {}) {
    const metadata = {
        hierarchy: {
            depth,
            totalNodes,
            maxDepth: 10, // From MAX_PROJECT_DEPTH
        },
        totalProjects: totalNodes,
    };
    const tree = treeData;
    return createProjectSuccessResponse('get-project-tree', { tree: tree.length === 1 ? tree[0] : tree }, {
        message: `Retrieved project tree with ${totalNodes} nodes at depth ${depth}`,
        ...options,
        metadata
    });
}
/**
 * Creates a breadcrumb response for project hierarchy navigation
 */
function createBreadcrumbResponse(breadcrumb, options = {}) {
    const metadata = {
        navigation: {
            breadcrumbLength: breadcrumb.length,
            hasPath: breadcrumb.length > 0,
        },
        path: breadcrumb.map((p) => p.title).join(' > ') || 'Root',
        depth: breadcrumb.length,
    };
    return createProjectSuccessResponse('get-project-breadcrumb', { breadcrumb }, {
        message: `Retrieved breadcrumb path with ${breadcrumb.length} items`,
        ...options,
        metadata
    });
}
//# sourceMappingURL=response-formatter.js.map