"use strict";
/**
 * Vikunja Client Factory
 * Provides dependency injection for Vikunja client instances
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.VikunjaClientFactory = void 0;
/**
 * Factory for creating and managing Vikunja client instances
 * Uses dependency injection instead of global state
 */
class VikunjaClientFactory {
    authManager;
    VikunjaClientClass;
    clientInstance = null;
    currentApiUrl = null;
    currentApiToken = null;
    constructor(authManager, VikunjaClientClass) {
        this.authManager = authManager;
        this.VikunjaClientClass = VikunjaClientClass;
    }
    /**
     * Get an authenticated Vikunja client instance
     */
    getClient() {
        const session = this.authManager.getSession();
        // Check if we need to create a new client
        if (!this.clientInstance ||
            this.currentApiUrl !== session.apiUrl ||
            this.currentApiToken !== session.apiToken) {
            // Clean up old client if it exists
            if (this.clientInstance) {
                this.clientInstance = null;
            }
            this.clientInstance = new this.VikunjaClientClass(session.apiUrl, session.apiToken);
            this.currentApiUrl = session.apiUrl;
            this.currentApiToken = session.apiToken;
        }
        if (!this.clientInstance) {
            throw new Error('Failed to create Vikunja client instance');
        }
        return this.clientInstance;
    }
    /**
     * Cleanup function to reset client instance
     */
    cleanup() {
        this.clientInstance = null;
        this.currentApiUrl = null;
        this.currentApiToken = null;
    }
    /**
     * Check if the factory has a valid session
     */
    hasValidSession() {
        try {
            this.authManager.getSession();
            return true;
        }
        catch {
            return false;
        }
    }
}
exports.VikunjaClientFactory = VikunjaClientFactory;
//# sourceMappingURL=VikunjaClientFactory.js.map