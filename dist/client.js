"use strict";
/**
 * Vikunja Client Factory Exports
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientContext = exports.VikunjaClientFactory = void 0;
exports.getClientFromContext = getClientFromContext;
exports.setGlobalClientFactory = setGlobalClientFactory;
exports.clearGlobalClientFactory = clearGlobalClientFactory;
exports.createVikunjaClientFactory = createVikunjaClientFactory;
const node_vikunja_extended_1 = require("./types/node-vikunja-extended");
const VikunjaClientFactory_1 = require("./client/VikunjaClientFactory");
const async_mutex_1 = require("async-mutex");
const error_handler_1 = require("./utils/error-handler");
var VikunjaClientFactory_2 = require("./client/VikunjaClientFactory");
Object.defineProperty(exports, "VikunjaClientFactory", { enumerable: true, get: function () { return VikunjaClientFactory_2.VikunjaClientFactory; } });
/**
 * Client context for dependency injection with thread safety
 *
 * NOTE: Only async getInstanceAsync() method is available to prevent race conditions.
 */
class ClientContext {
    static instance = null;
    static instanceMutex = new async_mutex_1.Mutex();
    clientFactory = null;
    factoryMutex = new async_mutex_1.Mutex();
    constructor() { }
    /**
     * Thread-safe async getInstance for new code
     */
    static async getInstanceAsync() {
        const release = await ClientContext.instanceMutex.acquire();
        try {
            if (!ClientContext.instance) {
                ClientContext.instance = new ClientContext();
            }
            return ClientContext.instance;
        }
        finally {
            release();
        }
    }
    /**
     * Set the client factory for dependency injection (thread-safe)
     */
    async setClientFactory(factory) {
        const release = await this.factoryMutex.acquire();
        try {
            this.clientFactory = factory;
        }
        finally {
            release();
        }
    }
    /**
     * Clear the client factory (for testing, thread-safe)
     */
    async clearClientFactory() {
        const release = await this.factoryMutex.acquire();
        try {
            this.clientFactory = null;
        }
        finally {
            release();
        }
    }
    /**
     * Get a client instance using the factory (thread-safe)
     */
    async getClient() {
        const release = await this.factoryMutex.acquire();
        try {
            if (this.clientFactory) {
                return this.clientFactory.getClient();
            }
            throw (0, error_handler_1.createAuthRequiredError)('get Vikunja client');
        }
        finally {
            release();
        }
    }
    /**
     * Check if factory is available (thread-safe)
     */
    async hasFactory() {
        const release = await this.factoryMutex.acquire();
        try {
            return this.clientFactory !== null;
        }
        finally {
            release();
        }
    }
}
exports.ClientContext = ClientContext;
/**
 * Convenience function to get client from context (thread-safe)
 */
async function getClientFromContext() {
    const context = await ClientContext.getInstanceAsync();
    return context.getClient();
}
/**
 * Set the global client factory for all tools (thread-safe)
 */
async function setGlobalClientFactory(factory) {
    const context = await ClientContext.getInstanceAsync();
    await context.setClientFactory(factory);
}
/**
 * Clear the global client factory (for testing, thread-safe)
 */
async function clearGlobalClientFactory() {
    const context = await ClientContext.getInstanceAsync();
    await context.clearClientFactory();
}
/**
 * Creates a new VikunjaClientFactory with dependency injection
 */
async function createVikunjaClientFactory(authManager) {
    // Dynamically import VikunjaClient
    const module = await import('node-vikunja');
    if (!(0, node_vikunja_extended_1.isVikunjaClientConstructor)(module.VikunjaClient)) {
        throw (0, error_handler_1.createInternalError)('Invalid VikunjaClient constructor imported from node-vikunja module');
    }
    return new VikunjaClientFactory_1.VikunjaClientFactory(authManager, module.VikunjaClient);
}
//# sourceMappingURL=client.js.map