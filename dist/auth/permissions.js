"use strict";
/**
 * Permission System for Tool Access Control
 * Centralizes authentication requirements and eliminates conditional tool registration
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionManager = exports.TOOL_PERMISSIONS = exports.Permission = void 0;
/**
 * Permissions required for different tool operations
 */
var Permission;
(function (Permission) {
    // Basic permissions available with both auth types
    Permission["BASIC_AUTH"] = "basic_auth";
    Permission["TASK_MANAGEMENT"] = "task_management";
    Permission["PROJECT_MANAGEMENT"] = "project_management";
    Permission["LABEL_MANAGEMENT"] = "label_management";
    Permission["TEAM_MANAGEMENT"] = "team_management";
    Permission["FILTER_MANAGEMENT"] = "filter_management";
    Permission["TEMPLATE_MANAGEMENT"] = "template_management";
    Permission["WEBHOOK_MANAGEMENT"] = "webhook_management";
    Permission["BATCH_IMPORT"] = "batch_import";
    // Advanced permissions requiring JWT authentication
    Permission["USER_MANAGEMENT"] = "user_management";
    Permission["DATA_EXPORT"] = "data_export";
})(Permission || (exports.Permission = Permission = {}));
/**
 * Maps authentication types to their available permissions
 */
const AUTH_TYPE_PERMISSIONS = {
    'api-token': [
        Permission.BASIC_AUTH,
        Permission.TASK_MANAGEMENT,
        Permission.PROJECT_MANAGEMENT,
        Permission.LABEL_MANAGEMENT,
        Permission.TEAM_MANAGEMENT,
        Permission.FILTER_MANAGEMENT,
        Permission.TEMPLATE_MANAGEMENT,
        Permission.WEBHOOK_MANAGEMENT,
        Permission.BATCH_IMPORT,
    ],
    'jwt': [
        // JWT includes all API token permissions plus advanced ones
        Permission.BASIC_AUTH,
        Permission.TASK_MANAGEMENT,
        Permission.PROJECT_MANAGEMENT,
        Permission.LABEL_MANAGEMENT,
        Permission.TEAM_MANAGEMENT,
        Permission.FILTER_MANAGEMENT,
        Permission.TEMPLATE_MANAGEMENT,
        Permission.WEBHOOK_MANAGEMENT,
        Permission.BATCH_IMPORT,
        Permission.USER_MANAGEMENT,
        Permission.DATA_EXPORT,
    ],
};
/**
 * Maps tools to their required permissions
 */
exports.TOOL_PERMISSIONS = {
    // Always available (only requires basic auth)
    'vikunja_auth': [Permission.BASIC_AUTH],
    'vikunja_tasks': [Permission.BASIC_AUTH, Permission.TASK_MANAGEMENT],
    'vikunja_projects': [Permission.BASIC_AUTH, Permission.PROJECT_MANAGEMENT],
    'vikunja_labels': [Permission.BASIC_AUTH, Permission.LABEL_MANAGEMENT],
    'vikunja_teams': [Permission.BASIC_AUTH, Permission.TEAM_MANAGEMENT],
    'vikunja_filters': [Permission.BASIC_AUTH, Permission.FILTER_MANAGEMENT],
    'vikunja_templates': [Permission.BASIC_AUTH, Permission.TEMPLATE_MANAGEMENT],
    'vikunja_webhooks': [Permission.BASIC_AUTH, Permission.WEBHOOK_MANAGEMENT],
    'vikunja_batch_import': [Permission.BASIC_AUTH, Permission.BATCH_IMPORT],
    // JWT-only tools
    'vikunja_users': [Permission.BASIC_AUTH, Permission.USER_MANAGEMENT],
    'vikunja_export_project': [Permission.BASIC_AUTH, Permission.DATA_EXPORT],
    'vikunja_request_user_export': [Permission.BASIC_AUTH, Permission.DATA_EXPORT],
    'vikunja_download_user_export': [Permission.BASIC_AUTH, Permission.DATA_EXPORT],
};
/**
 * Centralized permission checker
 */
class PermissionManager {
    /**
     * Check if current session has required permissions for a tool
     */
    static checkToolPermission(session, toolName) {
        // Handle no authentication
        if (!session) {
            const requiredPermissions = exports.TOOL_PERMISSIONS[toolName] || [Permission.BASIC_AUTH];
            return {
                hasPermission: false,
                missingPermissions: requiredPermissions,
                errorMessage: 'Authentication required. Please use vikunja_auth.connect first.',
            };
        }
        // Get required permissions for the tool
        const requiredPermissions = exports.TOOL_PERMISSIONS[toolName];
        if (!requiredPermissions) {
            // Unknown tool - allow by default but require basic auth
            return this.checkPermissions(session, [Permission.BASIC_AUTH]);
        }
        return this.checkPermissions(session, requiredPermissions);
    }
    /**
     * Check if session has specific permissions
     */
    static checkPermissions(session, requiredPermissions) {
        const availablePermissions = AUTH_TYPE_PERMISSIONS[session.authType];
        const missingPermissions = [];
        // Handle case where auth type is not recognized
        if (!availablePermissions) {
            return {
                hasPermission: false,
                missingPermissions: requiredPermissions,
                errorMessage: `Unknown authentication type: ${session.authType}`,
            };
        }
        // Check each required permission
        for (const permission of requiredPermissions) {
            if (!availablePermissions.includes(permission)) {
                missingPermissions.push(permission);
            }
        }
        if (missingPermissions.length === 0) {
            return { hasPermission: true, missingPermissions: [] };
        }
        // Generate helpful error message and suggestions
        const errorMessage = this.generatePermissionErrorMessage(session.authType, missingPermissions);
        const suggestedAuthType = this.shouldSuggestJWT(missingPermissions) ? 'jwt' : undefined;
        const result = {
            hasPermission: false,
            missingPermissions,
            errorMessage,
            ...(suggestedAuthType !== undefined && { suggestedAuthType }),
        };
        return result;
    }
    /**
     * Get all available permissions for an auth type
     */
    static getAvailablePermissions(authType) {
        return [...AUTH_TYPE_PERMISSIONS[authType]];
    }
    /**
     * Check if upgrading to JWT would grant the missing permissions
     */
    static shouldSuggestJWT(missingPermissions) {
        const jwtOnlyPermissions = [Permission.USER_MANAGEMENT, Permission.DATA_EXPORT];
        return missingPermissions.some(permission => jwtOnlyPermissions.includes(permission));
    }
    /**
     * Generate helpful error message for permission failures
     */
    static generatePermissionErrorMessage(currentAuthType, missingPermissions) {
        const jwtOnlyPermissions = [Permission.USER_MANAGEMENT, Permission.DATA_EXPORT];
        const needsJWT = missingPermissions.some(permission => jwtOnlyPermissions.includes(permission));
        if (needsJWT && currentAuthType === 'api-token') {
            const operationNames = missingPermissions
                .filter(p => jwtOnlyPermissions.includes(p))
                .map(p => {
                switch (p) {
                    case Permission.USER_MANAGEMENT: return 'user operations';
                    case Permission.DATA_EXPORT: return 'export operations';
                    default: return p.replace('_', ' ');
                }
            })
                .join(' and ');
            return `${operationNames} require JWT authentication. Please reconnect using vikunja_auth.connect with JWT authentication.`;
        }
        // Generic permission error (shouldn't happen in current implementation)
        return `Insufficient permissions. Missing: ${missingPermissions.join(', ')}`;
    }
}
exports.PermissionManager = PermissionManager;
//# sourceMappingURL=permissions.js.map