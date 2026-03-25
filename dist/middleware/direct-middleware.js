"use strict";
/**
 * Direct Middleware Application
 * Simplified middleware functions without wrapper-on-wrapper patterns
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyRateLimiting = applyRateLimiting;
exports.applyPermissions = applyPermissions;
exports.applyBothMiddleware = applyBothMiddleware;
const permissions_1 = require("../auth/permissions");
const errors_1 = require("../types/errors");
const logger_1 = require("../utils/logger");
const simplified_rate_limit_1 = require("./simplified-rate-limit");
// Direct rate limiting application
function applyRateLimiting(toolName, handler) {
    return (0, simplified_rate_limit_1.withRateLimit)(toolName, handler);
}
// Direct permission checking application
function applyPermissions(toolName, authManager, handler) {
    return async (...args) => {
        // Get current session (null if not authenticated)
        const session = authManager.isAuthenticated() ? authManager.getSession() : null;
        // Check permissions
        const permissionResult = permissions_1.PermissionManager.checkToolPermission(session, toolName);
        if (!permissionResult.hasPermission) {
            logger_1.logger.debug(`Permission denied for tool ${toolName}:`, {
                authType: session?.authType,
                missingPermissions: permissionResult.missingPermissions,
                suggestedAuthType: permissionResult.suggestedAuthType,
            });
            // Use appropriate error code based on the issue
            const errorCode = session
                ? errors_1.ErrorCode.PERMISSION_DENIED
                : errors_1.ErrorCode.AUTH_REQUIRED;
            throw new errors_1.MCPError(errorCode, permissionResult.errorMessage || 'Permission denied');
        }
        // Permission granted - execute the tool
        logger_1.logger.debug(`Permission granted for tool ${toolName}`, {
            authType: session?.authType,
        });
        return handler(...args);
    };
}
// Combined middleware application for tools that need both
function applyBothMiddleware(toolName, authManager, handler) {
    const withPermissions = applyPermissions(toolName, authManager, handler);
    return applyRateLimiting(toolName, withPermissions);
}
//# sourceMappingURL=direct-middleware.js.map