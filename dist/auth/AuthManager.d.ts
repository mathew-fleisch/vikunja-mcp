/**
 * Authentication Manager
 * Handles session management and token refresh for the MCP server
 */
import type { AuthSession } from '../types';
export declare class AuthManager {
    private session;
    /**
     * Detect authentication type based on token format
     */
    static detectAuthType(token: string): 'api-token' | 'jwt';
    /**
     * Initialize a new auth session
     */
    connect(apiUrl: string, apiToken: string, authType?: 'api-token' | 'jwt'): void;
    /**
     * Get current session
     * @throws MCPError if not authenticated
     */
    getSession(): AuthSession;
    /**
     * Check if authenticated
     */
    isAuthenticated(): boolean;
    /**
     * Clear session
     */
    disconnect(): void;
    /**
     * Get auth status
     */
    getStatus(): {
        authenticated: boolean;
        apiUrl?: string;
        userId?: string;
        authType?: 'api-token' | 'jwt';
    };
    /**
     * Get authentication type
     * @throws MCPError if not authenticated
     */
    getAuthType(): 'api-token' | 'jwt';
    /**
     * Save session with auth type
     */
    saveSession(session: AuthSession): void;
    /**
     * Test-only method to set user ID
     * @throws Error if used in production
     */
    setTestUserId(userId: string): void;
    /**
     * Test-only method to set token expiry
     * @throws Error if used in production
     */
    setTestTokenExpiry(expiry: Date): void;
    /**
     * Validate test environment - prevents test methods from being used in production
     * @throws Error if not in test environment
     */
    private validateTestEnvironment;
}
//# sourceMappingURL=AuthManager.d.ts.map