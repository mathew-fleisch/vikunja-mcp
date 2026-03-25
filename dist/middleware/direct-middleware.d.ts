/**
 * Direct Middleware Application
 * Simplified middleware functions without wrapper-on-wrapper patterns
 */
import type { AuthManager } from '../auth/AuthManager';
export declare function applyRateLimiting<T extends unknown[], R>(toolName: string, handler: (...args: T) => Promise<R>): (...args: T) => Promise<R>;
export declare function applyPermissions<T extends unknown[], R>(toolName: string, authManager: AuthManager, handler: (...args: T) => Promise<R>): (...args: T) => Promise<R>;
export declare function applyBothMiddleware<T extends unknown[], R>(toolName: string, authManager: AuthManager, handler: (...args: T) => Promise<R>): (...args: T) => Promise<R>;
//# sourceMappingURL=direct-middleware.d.ts.map