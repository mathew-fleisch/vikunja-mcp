"use strict";
/**
 * MCP Server Error Types and Utilities
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.MCPError = exports.ErrorCode = void 0;
var ErrorCode;
(function (ErrorCode) {
    ErrorCode["AUTH_REQUIRED"] = "AUTH_REQUIRED";
    ErrorCode["AUTH_FAILED"] = "AUTH_FAILED";
    ErrorCode["NOT_FOUND"] = "NOT_FOUND";
    ErrorCode["PERMISSION_DENIED"] = "PERMISSION_DENIED";
    ErrorCode["VALIDATION_ERROR"] = "VALIDATION_ERROR";
    ErrorCode["API_ERROR"] = "API_ERROR";
    ErrorCode["NETWORK_ERROR"] = "NETWORK_ERROR";
    ErrorCode["NOT_IMPLEMENTED"] = "NOT_IMPLEMENTED";
    ErrorCode["INTERNAL_ERROR"] = "INTERNAL_ERROR";
    ErrorCode["RATE_LIMIT_EXCEEDED"] = "RATE_LIMIT_EXCEEDED";
    ErrorCode["REQUEST_TOO_LARGE"] = "REQUEST_TOO_LARGE";
    ErrorCode["TIMEOUT_ERROR"] = "TIMEOUT_ERROR";
})(ErrorCode || (exports.ErrorCode = ErrorCode = {}));
class MCPError extends Error {
    code;
    details;
    constructor(code, message, details) {
        super(message);
        this.code = code;
        if (details !== undefined) {
            this.details = details;
        }
        this.name = 'MCPError';
    }
    toJSON() {
        return {
            error: {
                code: this.code,
                message: this.message,
                details: this.details,
            },
        };
    }
}
exports.MCPError = MCPError;
//# sourceMappingURL=errors.js.map