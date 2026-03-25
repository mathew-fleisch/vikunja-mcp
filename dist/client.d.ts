/**
 * Vikunja Client Factory Exports
 */
import type { VikunjaClient } from 'node-vikunja';
import type { AuthManager } from './auth/AuthManager';
import { VikunjaClientFactory } from './client/VikunjaClientFactory';
export { VikunjaClientFactory } from './client/VikunjaClientFactory';
/**
 * Client context for dependency injection with thread safety
 *
 * NOTE: Only async getInstanceAsync() method is available to prevent race conditions.
 */
declare class ClientContext {
    private static instance;
    private static instanceMutex;
    private clientFactory;
    private factoryMutex;
    private constructor();
    /**
     * Thread-safe async getInstance for new code
     */
    static getInstanceAsync(): Promise<ClientContext>;
    /**
     * Set the client factory for dependency injection (thread-safe)
     */
    setClientFactory(factory: VikunjaClientFactory): Promise<void>;
    /**
     * Clear the client factory (for testing, thread-safe)
     */
    clearClientFactory(): Promise<void>;
    /**
     * Get a client instance using the factory (thread-safe)
     */
    getClient(): Promise<VikunjaClient>;
    /**
     * Check if factory is available (thread-safe)
     */
    hasFactory(): Promise<boolean>;
}
/**
 * Convenience function to get client from context (thread-safe)
 */
export declare function getClientFromContext(): Promise<VikunjaClient>;
/**
 * Set the global client factory for all tools (thread-safe)
 */
export declare function setGlobalClientFactory(factory: VikunjaClientFactory): Promise<void>;
/**
 * Clear the global client factory (for testing, thread-safe)
 */
export declare function clearGlobalClientFactory(): Promise<void>;
export { ClientContext };
/**
 * Creates a new VikunjaClientFactory with dependency injection
 */
export declare function createVikunjaClientFactory(authManager: AuthManager): Promise<VikunjaClientFactory>;
//# sourceMappingURL=client.d.ts.map