"use strict";
/**
 * Simple Response Factory
 * Replaces 2,925-line AORP system with clean, direct response formatting
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSimpleResponse = createSimpleResponse;
exports.createAorpResponse = createSimpleResponse;
exports.formatResponseForMcp = formatResponseForMcp;
exports.formatAorpAsMarkdown = formatResponseForMcp;
exports.createTaskResponse = createTaskResponse;
exports.createStandardResponse = createTaskResponse;
exports.createTaskAorpResponse = createTaskResponse;
exports.createSimpleErrorResponse = createSimpleErrorResponse;
exports.createAorpErrorResponse = createSimpleErrorResponse;
exports.createAorpFromData = createAorpFromData;
const simple_response_1 = require("./simple-response");
/**
 * Create a simple response (replaces createAorpResponse)
 * Direct replacement for AORP factory functions
 */
function createSimpleResponse(operation, message, data, options) {
    const { success = true, metadata } = options || {};
    if (success) {
        return (0, simple_response_1.createSuccessResponse)(operation, message, data, {
            timestamp: new Date().toISOString(),
            success,
            operation,
            ...metadata,
        });
    }
    else {
        return (0, simple_response_1.createErrorResponse)(operation, message, 'OPERATION_FAILED', {
            timestamp: new Date().toISOString(),
            success: false,
            operation,
            ...metadata,
        });
    }
}
/**
 * Format response for MCP (replaces AORP formatting)
 */
function formatResponseForMcp(response) {
    return response.content;
}
/**
 * Create task response (replaces createTaskResponse)
 * Now handles flexible data for backward compatibility
 */
function createTaskResponse(operation, message, data, metadata, sessionId) {
    // Handle both task data structure and arbitrary data objects
    const responseData = data && typeof data === 'object' && 'tasks' in data ? data.tasks : data;
    // Respect success flag from metadata, default to true
    const successFlag = metadata?.success !== undefined ? metadata.success : true;
    const responseMetadata = {
        timestamp: new Date().toISOString(),
        success: successFlag,
        operation,
        ...metadata,
    };
    if (sessionId !== undefined) {
        responseMetadata.sessionId = sessionId;
    }
    // Use createErrorResponse for failed operations, createSuccessResponse for successful ones
    if (successFlag) {
        return (0, simple_response_1.createSuccessResponse)(operation, message, responseData, responseMetadata);
    }
    else {
        return (0, simple_response_1.createErrorResponse)(operation, message, 'OPERATION_FAILED', responseMetadata);
    }
}
/**
 * Create error response (replaces createAorpErrorResponse)
 */
function createSimpleErrorResponse(operation, message, errorCode = 'UNKNOWN_ERROR', metadata) {
    return (0, simple_response_1.createErrorResponse)(operation, message, errorCode, metadata);
}
/**
 * Create AORP response from data (compatibility function)
 * Simple replacement for createAorpFromData
 */
function createAorpFromData(operation, message, success = true, details) {
    return createSimpleResponse(operation, details || message, undefined, { success });
}
//# sourceMappingURL=response-factory.js.map