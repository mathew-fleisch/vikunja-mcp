"use strict";
/**
 * Simple Response Types
 * Replaces over-engineered AORP system with clean response types
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createErrorResponse = createErrorResponse;
/**
 * Helper function to create a standard error response
 * Kept for error handling compatibility
 */
function createErrorResponse(operation, message, code, details) {
    const response = {
        success: false,
        operation,
        message,
    };
    if (code !== undefined) {
        response.code = code;
    }
    if (details !== undefined) {
        response.details = details;
    }
    return response;
}
//# sourceMappingURL=responses.js.map