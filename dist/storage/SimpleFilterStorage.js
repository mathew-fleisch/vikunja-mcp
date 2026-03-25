"use strict";
/**
 * Simple filter storage - eliminates over-engineering
 *
 * Replaces 33 files and 9,803 lines with essential functionality:
 * - Session-isolated filter storage
 * - Thread-safe operations with mutex
 * - Same external API as before
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.storageManager = exports.FilterStorageManager = exports.SimpleFilterStorage = void 0;
const logger_1 = require("../utils/logger");
const async_mutex_1 = require("async-mutex");
const uuid_1 = require("uuid");
/**
 * Simple filter storage implementation
 */
class SimpleFilterStorage {
    filters = new Map();
    mutex = new async_mutex_1.Mutex();
    session;
    constructor(sessionId, userId, apiUrl) {
        this.session = {
            id: sessionId,
            createdAt: new Date(),
            lastAccessAt: new Date(),
            ...(userId !== undefined && { userId }),
            ...(apiUrl !== undefined && { apiUrl }),
        };
    }
    updateAccessTime() {
        this.session.lastAccessAt = new Date();
    }
    async list() {
        const release = await this.mutex.acquire();
        try {
            this.updateAccessTime();
            return Array.from(this.filters.values()).sort((a, b) => b.updated.getTime() - a.updated.getTime());
        }
        finally {
            release();
        }
    }
    async get(id) {
        const release = await this.mutex.acquire();
        try {
            this.updateAccessTime();
            return this.filters.get(id) || null;
        }
        finally {
            release();
        }
    }
    async create(filter) {
        const release = await this.mutex.acquire();
        try {
            this.updateAccessTime();
            const now = new Date();
            const savedFilter = {
                ...filter,
                id: (0, uuid_1.v4)(),
                created: now,
                updated: now,
            };
            this.filters.set(savedFilter.id, savedFilter);
            return savedFilter;
        }
        finally {
            release();
        }
    }
    async update(id, filter) {
        const release = await this.mutex.acquire();
        try {
            this.updateAccessTime();
            const existing = this.filters.get(id);
            if (!existing) {
                throw new Error(`Filter with id ${id} not found`);
            }
            const updated = {
                ...existing,
                ...filter,
                updated: new Date(),
            };
            this.filters.set(id, updated);
            return updated;
        }
        finally {
            release();
        }
    }
    async delete(id) {
        const release = await this.mutex.acquire();
        try {
            this.updateAccessTime();
            if (!this.filters.has(id)) {
                throw new Error(`Filter with id ${id} not found`);
            }
            this.filters.delete(id);
        }
        finally {
            release();
        }
    }
    async findByName(name) {
        const release = await this.mutex.acquire();
        try {
            this.updateAccessTime();
            for (const filter of this.filters.values()) {
                if (filter.name === name) {
                    return filter;
                }
            }
            return null;
        }
        finally {
            release();
        }
    }
    async getByProject(projectId) {
        const release = await this.mutex.acquire();
        try {
            this.updateAccessTime();
            const projectFilters = [];
            for (const filter of this.filters.values()) {
                if (filter.projectId === projectId) {
                    projectFilters.push(filter);
                }
            }
            return projectFilters.sort((a, b) => b.updated.getTime() - a.updated.getTime());
        }
        finally {
            release();
        }
    }
    /**
     * Session management
     */
    getSession() {
        return { ...this.session };
    }
    /**
     * Get storage statistics
     */
    async getStats() {
        const release = await this.mutex.acquire();
        try {
            this.updateAccessTime();
            return {
                filterCount: this.filters.size,
                sessionId: this.session.id,
                createdAt: this.session.createdAt,
                lastAccessAt: this.session.lastAccessAt,
                storageType: 'memory',
            };
        }
        finally {
            release();
        }
    }
    /**
     * Clear all filters (for testing)
     */
    async clear() {
        const release = await this.mutex.acquire();
        try {
            this.updateAccessTime();
            this.filters.clear();
        }
        finally {
            release();
        }
    }
    /**
     * Health check
     */
    healthCheck() {
        return {
            healthy: true,
            details: {
                storageType: 'memory',
                filterCount: this.filters.size,
                sessionId: this.session.id,
            },
        };
    }
    /**
     * Close storage
     */
    async close() {
        const release = await this.mutex.acquire();
        try {
            this.filters.clear();
        }
        finally {
            release();
        }
    }
}
exports.SimpleFilterStorage = SimpleFilterStorage;
/**
 * Storage manager
 */
class FilterStorageManager {
    storageInstances = new Map();
    cleanupInterval = null;
    mutex = new async_mutex_1.Mutex();
    // Clean up sessions after 1 hour
    CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
    SESSION_TIMEOUT_MS = 60 * 60 * 1000;
    constructor() {
        this.startCleanupTimer();
    }
    async getStorage(sessionId, userId, apiUrl) {
        const release = await this.mutex.acquire();
        try {
            let storage = this.storageInstances.get(sessionId);
            if (!storage) {
                storage = new SimpleFilterStorage(sessionId, userId, apiUrl);
                this.storageInstances.set(sessionId, storage);
            }
            return storage;
        }
        finally {
            release();
        }
    }
    async getAllStats() {
        const release = await this.mutex.acquire();
        try {
            const stats = [];
            for (const [sessionId, storage] of this.storageInstances) {
                const storageStats = await storage.getStats();
                stats.push({
                    sessionId,
                    filterCount: storageStats.filterCount,
                    createdAt: storageStats.createdAt,
                    lastAccessAt: storageStats.lastAccessAt,
                    memoryUsageKb: 0, // Simplified - no detailed memory tracking
                });
            }
            return stats;
        }
        finally {
            release();
        }
    }
    startCleanupTimer() {
        this.cleanupInterval = setInterval(() => {
            this.cleanupInactiveSessions().catch(error => {
                logger_1.logger.error('Failed to cleanup inactive sessions', { error: error instanceof Error ? error.message : String(error) });
            });
        }, this.CLEANUP_INTERVAL_MS);
    }
    async cleanupInactiveSessions() {
        const now = Date.now();
        const expiredSessions = [];
        const release = await this.mutex.acquire();
        try {
            for (const [sessionId, storage] of this.storageInstances) {
                const session = storage.getSession();
                if (now - session.lastAccessAt.getTime() > this.SESSION_TIMEOUT_MS) {
                    expiredSessions.push(sessionId);
                }
            }
            for (const sessionId of expiredSessions) {
                const storage = this.storageInstances.get(sessionId);
                if (storage) {
                    await storage.close();
                    this.storageInstances.delete(sessionId);
                    logger_1.logger.debug('Cleaned up expired storage session', { sessionId });
                }
            }
        }
        finally {
            release();
        }
    }
    /**
     * Cleanup on process exit
     */
    async destroy() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
        }
        const release = await this.mutex.acquire();
        try {
            for (const storage of this.storageInstances.values()) {
                await storage.close();
            }
            this.storageInstances.clear();
        }
        finally {
            release();
        }
    }
    /**
     * Clear all storage instances (for testing)
     */
    async clearAll() {
        const release = await this.mutex.acquire();
        try {
            for (const storage of this.storageInstances.values()) {
                await storage.clear();
            }
            this.storageInstances.clear();
        }
        finally {
            release();
        }
    }
    /**
     * Stop cleanup timer (for testing)
     */
    stopCleanupTimer() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
        }
    }
}
exports.FilterStorageManager = FilterStorageManager;
// Global storage manager instance
exports.storageManager = new FilterStorageManager();
// Cleanup on process exit
process.on('exit', () => {
    exports.storageManager.destroy().catch(() => {
        // Ignore errors during shutdown
    });
});
process.on('SIGINT', () => {
    exports.storageManager.destroy().then(() => {
        process.exit(0);
    }).catch(() => {
        process.exit(1);
    });
});
process.on('SIGTERM', () => {
    exports.storageManager.destroy().then(() => {
        process.exit(0);
    }).catch(() => {
        process.exit(1);
    });
});
//# sourceMappingURL=SimpleFilterStorage.js.map