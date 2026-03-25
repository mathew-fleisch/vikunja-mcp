/**
 * Vikunja Client Factory
 * Provides dependency injection for Vikunja client instances
 */
import type { VikunjaClient } from 'node-vikunja';
import type { AuthManager } from '../auth/AuthManager';
import type { VikunjaClientConstructor } from '../types/node-vikunja-extended';
/**
 * Factory for creating and managing Vikunja client instances
 * Uses dependency injection instead of global state
 */
export declare class VikunjaClientFactory {
    private readonly authManager;
    private readonly VikunjaClientClass;
    private clientInstance;
    private currentApiUrl;
    private currentApiToken;
    constructor(authManager: AuthManager, VikunjaClientClass: VikunjaClientConstructor);
    /**
     * Get an authenticated Vikunja client instance
     */
    getClient(): VikunjaClient;
    /**
     * Cleanup function to reset client instance
     */
    cleanup(): void;
    /**
     * Check if the factory has a valid session
     */
    hasValidSession(): boolean;
}
//# sourceMappingURL=VikunjaClientFactory.d.ts.map