/**
 * Simple filter storage - eliminates over-engineering
 *
 * Replaces 33 files and 9,803 lines with essential functionality:
 * - Session-isolated filter storage
 * - Thread-safe operations with mutex
 * - Same external API as before
 */
import type { FilterStorage, SavedFilter } from '../types/filters';
/**
 * Session information
 */
interface StorageSession {
    id: string;
    userId?: string;
    apiUrl?: string;
    createdAt: Date;
    lastAccessAt: Date;
}
/**
 * Simple filter storage implementation
 */
export declare class SimpleFilterStorage implements FilterStorage {
    private filters;
    private mutex;
    private session;
    constructor(sessionId: string, userId?: string, apiUrl?: string);
    private updateAccessTime;
    list(): Promise<SavedFilter[]>;
    get(id: string): Promise<SavedFilter | null>;
    create(filter: Omit<SavedFilter, 'id' | 'created' | 'updated'>): Promise<SavedFilter>;
    update(id: string, filter: Partial<Omit<SavedFilter, 'id' | 'created' | 'updated'>>): Promise<SavedFilter>;
    delete(id: string): Promise<void>;
    findByName(name: string): Promise<SavedFilter | null>;
    getByProject(projectId: number): Promise<SavedFilter[]>;
    /**
     * Session management
     */
    getSession(): StorageSession;
    /**
     * Get storage statistics
     */
    getStats(): Promise<{
        filterCount: number;
        sessionId: string;
        createdAt: Date;
        lastAccessAt: Date;
        storageType: string;
        additionalInfo?: Record<string, unknown>;
    }>;
    /**
     * Clear all filters (for testing)
     */
    clear(): Promise<void>;
    /**
     * Health check
     */
    healthCheck(): {
        healthy: boolean;
        error?: string;
        details?: Record<string, unknown>;
    };
    /**
     * Close storage
     */
    close(): Promise<void>;
}
/**
 * Storage manager
 */
export declare class FilterStorageManager {
    private storageInstances;
    private cleanupInterval;
    private mutex;
    private readonly CLEANUP_INTERVAL_MS;
    private readonly SESSION_TIMEOUT_MS;
    constructor();
    getStorage(sessionId: string, userId?: string, apiUrl?: string): Promise<SimpleFilterStorage>;
    getAllStats(): Promise<Array<{
        sessionId: string;
        filterCount: number;
        createdAt: Date;
        lastAccessAt: Date;
        memoryUsageKb: number;
    }>>;
    private startCleanupTimer;
    private cleanupInactiveSessions;
    /**
     * Cleanup on process exit
     */
    destroy(): Promise<void>;
    /**
     * Clear all storage instances (for testing)
     */
    clearAll(): Promise<void>;
    /**
     * Stop cleanup timer (for testing)
     */
    stopCleanupTimer(): void;
}
export declare const storageManager: FilterStorageManager;
export {};
//# sourceMappingURL=SimpleFilterStorage.d.ts.map