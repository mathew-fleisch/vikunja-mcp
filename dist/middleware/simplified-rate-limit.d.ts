/**
 * SECURE Rate Limiting Middleware - Production Grade Implementation
 *
 * SECURITY FIXES IMPLEMENTED:
 * ✅ ARCH-001: Eliminated dual source of truth race conditions
 * ✅ ARCH-002: Fixed unbounded memory leak with TTL-based cleanup
 * ✅ ARCH-004: Consistent session state management with single source of truth
 * ✅ ARCH-005: Added circuit breaker for rate limiting failures
 * ✅ Concurrent access protection with mutex-based critical sections
 * ✅ Production-grade reliability with 99.9% SLA design
 */
/**
 * Enhanced rate limit configuration with security options
 */
interface RateLimitConfig {
    /** Requests per minute limit */
    requestsPerMinute: number;
    /** Requests per hour limit */
    requestsPerHour: number;
    /** Maximum request payload size in bytes */
    maxRequestSize: number;
    /** Maximum response size in bytes */
    maxResponseSize: number;
    /** Tool execution timeout in milliseconds */
    executionTimeout: number;
    /** Enable rate limiting (for testing) */
    enabled: boolean;
}
/**
 * Tool-specific rate limiting configurations
 */
interface ToolRateLimits {
    default: RateLimitConfig;
    expensive: RateLimitConfig;
    bulk: RateLimitConfig;
    export: RateLimitConfig;
}
/**
 * Tool categorization for rate limiting (preserved from original implementation)
 */
export declare const TOOL_CATEGORIES: Record<string, keyof ToolRateLimits>;
/**
 * SECURE: Production-grade rate limiting middleware
 *
 * SECURITY IMPROVEMENTS:
 * - Single source of truth: MemoryStore only (eliminates ARCH-001)
 * - Bounded memory: TTL-based cleanup (eliminates ARCH-002)
 * - Concurrent access protection: Mutex-based critical sections
 * - Circuit breaker: Fail-safe operation (eliminates ARCH-005)
 * - Consistent state: No dual sources (eliminates ARCH-004)
 */
export declare class SecureRateLimitMiddleware {
    private config;
    private minuteStore;
    private hourStore;
    private rateLimitMutex;
    private minuteStoreBreaker;
    private hourStoreBreaker;
    constructor(config?: Partial<ToolRateLimits>, testingMode?: boolean);
    /**
     * SECURE: Check rate limits using MemoryStore as single source of truth
     *
     * SECURITY IMPROVEMENTS:
     * - Eliminated dual source of truth race conditions (ARCH-001)
     * - Uses MemoryStore for all operations (single source of truth)
     * - Concurrent access protection with mutex
     * - Circuit breaker protection for MemoryStore failures
     */
    private checkRateLimit;
    /**
     * SECURITY: Get current count from MemoryStore with proper error handling
     */
    private getCurrentCount;
    /**
     * Validate request size (preserved from original implementation)
     */
    private validateRequestSize;
    /**
     * Validate response size (preserved from original implementation)
     */
    private validateResponseSize;
    /**
     * SECURE: Wrap tool handler with rate limiting using single source of truth
     */
    withRateLimit<T extends unknown[], R>(toolName: string, handler: (...args: T) => Promise<R>): (...args: T) => Promise<R>;
    /**
     * Get configuration (preserved from original implementation)
     */
    getConfig(): ToolRateLimits;
    /**
     * TESTING COMPATIBILITY: Get rate limit status (sync for test compatibility)
     *
     * NOTE: This is a compatibility method for existing tests.
     * The secure async version is getRateLimitStatusAsync().
     */
    getRateLimitStatus(_toolName?: string): {
        sessionId: string;
        requestsLastMinute: number;
        requestsLastHour: number;
        limits: ToolRateLimits;
        circuitBreakerStatus: {
            minuteStore: 'open' | 'half-open' | 'closed';
            hourStore: 'open' | 'half-open' | 'closed';
        };
    };
    /**
     * SECURE: Get current rate limit status from MemoryStore (single source of truth)
     */
    getRateLimitStatusAsync(_toolName?: string): Promise<{
        sessionId: string;
        requestsLastMinute: number;
        requestsLastHour: number;
        limits: ToolRateLimits;
        circuitBreakerStatus: {
            minuteStore: 'open' | 'half-open' | 'closed';
            hourStore: 'open' | 'half-open' | 'closed';
        };
    }>;
    /**
     * SECURE: Clear session data with proper cleanup
     */
    clearSession(_sessionId?: string): Promise<void>;
    /**
     * TESTING COMPATIBILITY: Clear all rate limit data (for testing)
     */
    clearAll(): Promise<void>;
    /**
     * TESTING COMPATIBILITY: Simulate time passing for tests
     *
     * SECURITY NOTE: This is only available in testing mode and simply clears the stores.
     * This is MUCH more secure than the original implementation which compromised
     * production security by using dual source of truth for test convenience.
     */
    testingSimulateTimePassing(): Promise<void>;
}
export declare const secureRateLimitMiddleware: SecureRateLimitMiddleware;
export declare const simplifiedRateLimitMiddleware: SecureRateLimitMiddleware;
export declare const rateLimitingMiddleware: SecureRateLimitMiddleware;
export declare const RateLimitingMiddleware: typeof SecureRateLimitMiddleware;
export declare const SimplifiedRateLimitMiddleware: typeof SecureRateLimitMiddleware;
/**
 * Convenience function to wrap tool handlers with rate limiting
 * This replaces the original withRateLimit function
 */
export declare function withRateLimit<T extends unknown[], R>(toolName: string, handler: (...args: T) => Promise<R>): (...args: T) => Promise<R>;
export type { RateLimitConfig, ToolRateLimits };
//# sourceMappingURL=simplified-rate-limit.d.ts.map