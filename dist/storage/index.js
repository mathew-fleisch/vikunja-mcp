"use strict";
/**
 * Simplified storage module - eliminates over-engineering
 *
 * Replaces 33 files and 9,803 lines with essential functionality:
 * - Session-isolated filter storage
 * - Thread-safe operations with mutex
 * - Same external API as before
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageDataError = exports.storageManager = exports.SimpleFilterStorage = void 0;
exports.createFilterStorage = createFilterStorage;
exports.getAllStorageStats = getAllStorageStats;
exports.healthCheckAllStorage = healthCheckAllStorage;
exports.migrateMemoryToPersistent = migrateMemoryToPersistent;
const logger_1 = require("../utils/logger");
const SimpleFilterStorage_1 = require("./SimpleFilterStorage");
Object.defineProperty(exports, "SimpleFilterStorage", { enumerable: true, get: function () { return SimpleFilterStorage_1.SimpleFilterStorage; } });
Object.defineProperty(exports, "storageManager", { enumerable: true, get: function () { return SimpleFilterStorage_1.storageManager; } });
const storage_errors_1 = require("../utils/storage-errors");
Object.defineProperty(exports, "StorageDataError", { enumerable: true, get: function () { return storage_errors_1.StorageDataError; } });
/**
 * Factory function to create filter storage instance
 * (Maintains API compatibility with previous code)
 */
async function createFilterStorage(sessionId, userId, apiUrl, _forcePersistent = false) {
    // Ignore forcePersistent - always use simple in-memory storage
    logger_1.logger.debug('Creating simple filter storage', {
        sessionId,
        userId,
        apiUrl,
    });
    return await SimpleFilterStorage_1.storageManager.getStorage(sessionId, userId, apiUrl);
}
/**
 * Get storage statistics for all active sessions
 */
async function getAllStorageStats() {
    try {
        const memoryStats = await SimpleFilterStorage_1.storageManager.getAllStats();
        const totalSessions = memoryStats.length;
        const totalFilters = memoryStats.reduce((sum, s) => sum + s.filterCount, 0);
        return {
            persistentSessions: [], // No persistent storage in simplified version
            memorySessions: memoryStats,
            totalSessions,
            totalFilters,
        };
    }
    catch (error) {
        logger_1.logger.error('Failed to get storage statistics', {
            error: error instanceof Error ? error.message : 'Unknown error',
        });
        return {
            persistentSessions: [],
            memorySessions: [],
            totalSessions: 0,
            totalFilters: 0,
        };
    }
}
/**
 * Perform health check on storage system
 */
async function healthCheckAllStorage() {
    try {
        const memoryStats = await SimpleFilterStorage_1.storageManager.getAllStats();
        return {
            overall: 'healthy',
            persistent: {
                healthy: true, // Not applicable in simplified version
                sessions: [],
            },
            memory: {
                healthy: true,
                sessionCount: memoryStats.length,
            },
            details: {
                timestamp: new Date().toISOString(),
                storageType: 'memory',
            },
        };
    }
    catch (error) {
        logger_1.logger.error('Failed to perform storage health check', {
            error: error instanceof Error ? error.message : 'Unknown error',
        });
        return {
            overall: 'unhealthy',
            persistent: {
                healthy: true,
                sessions: [],
            },
            memory: {
                healthy: false,
                sessionCount: 0,
            },
            details: {
                error: error instanceof Error ? error.message : 'Unknown error',
                timestamp: new Date().toISOString(),
            },
        };
    }
}
/**
 * Migration utility (no-op in simplified version)
 */
function migrateMemoryToPersistent() {
    logger_1.logger.info('Migration not needed - using simplified storage');
    return {
        success: true,
        migratedSessions: 0,
        migratedFilters: 0,
        errors: [],
    };
}
//# sourceMappingURL=index.js.map