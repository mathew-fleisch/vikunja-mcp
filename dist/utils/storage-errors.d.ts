/**
 * Error classes for storage operations
 * Separated to avoid circular imports with storage system
 */
export declare class StorageDataError extends Error {
    readonly code: string;
    constructor(message: string, code?: string, cause?: Error);
}
//# sourceMappingURL=storage-errors.d.ts.map