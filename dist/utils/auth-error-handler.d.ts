/**
 * Authentication Error Handler
 * Provides consistent handling of authentication errors across all tools
 */
/**
 * Check if an error is authentication-related using structured error classification
 * This replaces unsafe string-based classification to prevent false positives
 */
export declare function isAuthenticationError(error: unknown): boolean;
/**
 * Check if an error is specifically a JWT expiration error using precise pattern matching
 * This replaces unsafe substring matching to prevent false positives
 */
export declare function isJWTExpiredError(error: unknown): boolean;
/**
 * Create a detailed authentication error message based on the operation
 */
export declare function createAuthErrorMessage(operation: string, originalError: string): string;
/**
 * Handle authentication errors consistently
 */
export declare function handleAuthError(error: unknown, operation: string, fallbackMessage?: string): never;
//# sourceMappingURL=auth-error-handler.d.ts.map