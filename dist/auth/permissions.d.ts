/**
 * Permission System for Tool Access Control
 * Centralizes authentication requirements and eliminates conditional tool registration
 */
import type { AuthSession } from '../types';
/**
 * Permissions required for different tool operations
 */
export declare enum Permission {
    BASIC_AUTH = "basic_auth",// Basic authentication required
    TASK_MANAGEMENT = "task_management",// Task CRUD operations
    PROJECT_MANAGEMENT = "project_management",// Project CRUD operations
    LABEL_MANAGEMENT = "label_management",// Label CRUD operations
    TEAM_MANAGEMENT = "team_management",// Team CRUD operations
    FILTER_MANAGEMENT = "filter_management",// Filter operations
    TEMPLATE_MANAGEMENT = "template_management",// Template operations
    WEBHOOK_MANAGEMENT = "webhook_management",// Webhook operations
    BATCH_IMPORT = "batch_import",// Batch import operations
    USER_MANAGEMENT = "user_management",// User operations and settings
    DATA_EXPORT = "data_export"
}
/**
 * Maps tools to their required permissions
 */
export declare const TOOL_PERMISSIONS: Record<string, Permission[]>;
/**
 * Permission validation result
 */
export interface PermissionCheckResult {
    hasPermission: boolean;
    missingPermissions: Permission[];
    suggestedAuthType?: 'jwt';
    errorMessage?: string;
}
/**
 * Centralized permission checker
 */
export declare class PermissionManager {
    /**
     * Check if current session has required permissions for a tool
     */
    static checkToolPermission(session: AuthSession | null, toolName: string): PermissionCheckResult;
    /**
     * Check if session has specific permissions
     */
    static checkPermissions(session: AuthSession, requiredPermissions: Permission[]): PermissionCheckResult;
    /**
     * Get all available permissions for an auth type
     */
    static getAvailablePermissions(authType: 'api-token' | 'jwt'): Permission[];
    /**
     * Check if upgrading to JWT would grant the missing permissions
     */
    private static shouldSuggestJWT;
    /**
     * Generate helpful error message for permission failures
     */
    private static generatePermissionErrorMessage;
}
//# sourceMappingURL=permissions.d.ts.map