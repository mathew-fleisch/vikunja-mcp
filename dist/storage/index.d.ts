/**
 * Simplified storage module - eliminates over-engineering
 *
 * Replaces 33 files and 9,803 lines with essential functionality:
 * - Session-isolated filter storage
 * - Thread-safe operations with mutex
 * - Same external API as before
 */
import { SimpleFilterStorage, storageManager } from './SimpleFilterStorage';
import type { FilterStorage, SavedFilter } from '../types/filters';
import { StorageDataError } from '../utils/storage-errors';
export { SimpleFilterStorage, storageManager };
export type { FilterStorage, SavedFilter };
export { StorageDataError };
/**
 * Factory function to create filter storage instance
 * (Maintains API compatibility with previous code)
 */
export declare function createFilterStorage(sessionId: string, userId?: string, apiUrl?: string, _forcePersistent?: boolean): Promise<FilterStorage>;
/**
 * Get storage statistics for all active sessions
 */
export declare function getAllStorageStats(): Promise<{
    persistentSessions: Array<Record<string, never>>;
    memorySessions: Array<{
        sessionId: string;
        filterCount: number;
        createdAt: Date;
        lastAccessAt: Date;
        memoryUsageKb: number;
    }>;
    totalSessions: number;
    totalFilters: number;
}>;
/**
 * Perform health check on storage system
 */
export declare function healthCheckAllStorage(): Promise<{
    overall: 'healthy' | 'degraded' | 'unhealthy';
    persistent: {
        healthy: boolean;
        sessions: Array<Record<string, never>>;
    };
    memory: {
        healthy: boolean;
        sessionCount: number;
    };
    details?: Record<string, unknown>;
}>;
/**
 * Migration utility (no-op in simplified version)
 */
export declare function migrateMemoryToPersistent(): {
    success: boolean;
    migratedSessions: number;
    migratedFilters: number;
    errors: string[];
};
//# sourceMappingURL=index.d.ts.map