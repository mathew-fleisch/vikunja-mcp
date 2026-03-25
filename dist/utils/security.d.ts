/**
 * Enhanced security utilities for comprehensive credential masking and sensitive data protection
 * Prevents credential exposure in logs, monitoring systems, and error reports
 *
 * Security Features:
 * - Comprehensive sensitive key detection with regex patterns
 * - Case-insensitive matching with Unicode normalization
 * - Credential format detection (JWT, API keys, database URIs, etc.)
 * - Protection against encoding bypasses and Unicode attacks
 * - Performance-optimized for large datasets
 * - Integration with input sanitization layer for comprehensive protection
 */
/**
 * Enhanced credential masking that handles various formats
 * Shows only the first 4 characters followed by ellipsis for long credentials
 * Uses '[REDACTED]' for short credentials
 *
 * @param credential - The credential to mask (API token, password, etc.)
 * @returns Masked credential string or empty string if input is invalid
 */
export declare function maskCredential(credential: string | undefined | null): string;
/**
 * Masks sensitive information in URLs for logging
 * Enhanced detection of sensitive path components and query parameters
 *
 * @param url - The URL to mask
 * @returns Masked URL string or original if not a valid URL
 */
export declare function maskUrl(url: string | undefined | null): string;
/**
 * Enhanced log data sanitization with comprehensive credential masking
 * Recursively processes nested objects and arrays with advanced pattern detection
 *
 * @param data - The data object to sanitize
 * @returns Sanitized data with masked sensitive fields
 */
export declare function sanitizeLogData(data: unknown): unknown;
/**
 * Creates a secure configuration object for logging
 * Masks sensitive environment variables and configuration values
 *
 * @param config - Configuration object to sanitize
 * @returns Sanitized configuration for safe logging
 */
export declare function createSecureLogConfig(config: Record<string, unknown>): Record<string, unknown>;
/**
 * Generates a safe connection status message with masked credentials
 * Enhanced with comprehensive URL and token masking
 *
 * @param url - Connection URL
 * @param token - API token or credential
 * @param authType - Type of authentication being used
 * @returns Safe status message for logging
 */
export declare function createSecureConnectionMessage(url: string | undefined, token: string | undefined, authType?: string): string;
/**
 * Performance utility to clear the normalized key cache
 * Useful for testing or memory management in long-running processes
 */
export declare function clearSecurityCache(): void;
/**
 * Gets cache statistics for performance monitoring
 *
 * @returns Object containing cache size and performance metrics
 */
export declare function getSecurityCacheStats(): {
    size: number;
    maxSize: number;
};
//# sourceMappingURL=security.d.ts.map