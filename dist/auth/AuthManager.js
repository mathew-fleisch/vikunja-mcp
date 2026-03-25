"use strict";
/**
 * Authentication Manager
 * Handles session management and token refresh for the MCP server
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthManager = void 0;
const types_1 = require("../types");
const logger_1 = require("../utils/logger");
class AuthManager {
    session = null;
    /**
     * Detect authentication type based on token format
     */
    static detectAuthType(token) {
        // API tokens start with tk_
        if (token.startsWith('tk_')) {
            return 'api-token';
        }
        // JWTs have 3 parts separated by dots and start with eyJ (base64 for {"alg":)
        if (token.startsWith('eyJ') && token.split('.').length === 3) {
            return 'jwt';
        }
        // Default to API token for backward compatibility
        return 'api-token';
    }
    /**
     * Initialize a new auth session
     */
    connect(apiUrl, apiToken, authType) {
        // Auto-detect auth type if not provided
        const detectedAuthType = authType || AuthManager.detectAuthType(apiToken);
        logger_1.logger.debug('AuthManager.connect - Creating session with authType: %s', detectedAuthType);
        this.session = {
            apiUrl,
            apiToken,
            authType: detectedAuthType,
            // tokenExpiry and userId are optional
        };
        logger_1.logger.debug('AuthManager.connect - Session created successfully');
    }
    /**
     * Get current session
     * @throws MCPError if not authenticated
     */
    getSession() {
        if (!this.session) {
            throw new types_1.MCPError(types_1.ErrorCode.AUTH_REQUIRED, 'Authentication required. Please use vikunja_auth.connect first.');
        }
        return this.session;
    }
    /**
     * Check if authenticated
     */
    isAuthenticated() {
        return this.session !== null;
    }
    /**
     * Clear session
     */
    disconnect() {
        this.session = null;
    }
    /**
     * Get auth status
     */
    getStatus() {
        if (!this.session) {
            return { authenticated: false };
        }
        const status = {
            authenticated: true,
            apiUrl: this.session.apiUrl,
            authType: this.session.authType,
        };
        if (this.session.userId !== undefined) {
            status.userId = this.session.userId;
        }
        return status;
    }
    /**
     * Get authentication type
     * @throws MCPError if not authenticated
     */
    getAuthType() {
        if (!this.session) {
            throw new types_1.MCPError(types_1.ErrorCode.AUTH_REQUIRED, 'Authentication required. Please use vikunja_auth.connect first.');
        }
        return this.session.authType;
    }
    /**
     * Save session with auth type
     */
    saveSession(session) {
        this.session = session;
    }
    // ==========================================
    // TEST-ONLY METHODS - Protected by environment checks
    // These methods are only available in test environments
    // ==========================================
    /**
     * Test-only method to set user ID
     * @throws Error if used in production
     */
    setTestUserId(userId) {
        this.validateTestEnvironment();
        if (!this.session) {
            throw new types_1.MCPError(types_1.ErrorCode.AUTH_REQUIRED, 'Authentication required. Please use vikunja_auth.connect first.');
        }
        this.session.userId = userId;
    }
    /**
     * Test-only method to set token expiry
     * @throws Error if used in production
     */
    setTestTokenExpiry(expiry) {
        this.validateTestEnvironment();
        if (!this.session) {
            throw new types_1.MCPError(types_1.ErrorCode.AUTH_REQUIRED, 'Authentication required. Please use vikunja_auth.connect first.');
        }
        this.session.tokenExpiry = expiry;
    }
    /**
     * Validate test environment - prevents test methods from being used in production
     * @throws Error if not in test environment
     */
    validateTestEnvironment() {
        const nodeEnv = process.env.NODE_ENV;
        const jestRunning = process.env.JEST_WORKER_ID !== undefined || process.env.NODE_ENV === 'test';
        if (!jestRunning && nodeEnv !== 'test' && nodeEnv !== 'development') {
            throw new Error('AuthManager test methods can only be used in test environments. ' +
                'This is a security measure to prevent testing methods from being accessible in production.');
        }
    }
}
exports.AuthManager = AuthManager;
//# sourceMappingURL=AuthManager.js.map