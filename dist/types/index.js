"use strict";
/**
 * Type exports
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatAorpAsMarkdown = exports.createAorpErrorResponse = exports.createTaskAorpResponse = exports.createStandardResponse = exports.formatErrorMessage = exports.formatSuccessMessage = exports.formatMcpResponse = exports.createErrorResponse = exports.createSuccessResponse = exports.ErrorCode = exports.MCPError = void 0;
// Export from errors
var errors_1 = require("./errors");
Object.defineProperty(exports, "MCPError", { enumerable: true, get: function () { return errors_1.MCPError; } });
Object.defineProperty(exports, "ErrorCode", { enumerable: true, get: function () { return errors_1.ErrorCode; } });
// Export Simple Response utilities (replaces AORP)
var simple_response_1 = require("../utils/simple-response");
Object.defineProperty(exports, "createSuccessResponse", { enumerable: true, get: function () { return simple_response_1.createSuccessResponse; } });
Object.defineProperty(exports, "createErrorResponse", { enumerable: true, get: function () { return simple_response_1.createErrorResponse; } });
Object.defineProperty(exports, "formatMcpResponse", { enumerable: true, get: function () { return simple_response_1.formatMcpResponse; } });
Object.defineProperty(exports, "formatSuccessMessage", { enumerable: true, get: function () { return simple_response_1.formatSuccessMessage; } });
Object.defineProperty(exports, "formatErrorMessage", { enumerable: true, get: function () { return simple_response_1.formatErrorMessage; } });
// Legacy AORP compatibility exports
var response_factory_1 = require("../utils/response-factory");
Object.defineProperty(exports, "createStandardResponse", { enumerable: true, get: function () { return response_factory_1.createStandardResponse; } });
Object.defineProperty(exports, "createTaskAorpResponse", { enumerable: true, get: function () { return response_factory_1.createTaskResponse; } });
Object.defineProperty(exports, "createAorpErrorResponse", { enumerable: true, get: function () { return response_factory_1.createSimpleErrorResponse; } });
Object.defineProperty(exports, "formatAorpAsMarkdown", { enumerable: true, get: function () { return response_factory_1.formatResponseForMcp; } });
//# sourceMappingURL=index.js.map