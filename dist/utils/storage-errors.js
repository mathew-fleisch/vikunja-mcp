"use strict";
/**
 * Error classes for storage operations
 * Separated to avoid circular imports with storage system
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageDataError = void 0;
class StorageDataError extends Error {
    code;
    constructor(message, code = 'STORAGE_DATA_ERROR', cause) {
        super(message);
        this.name = 'StorageDataError';
        this.code = code;
        if (cause) {
            this.cause = cause;
        }
    }
}
exports.StorageDataError = StorageDataError;
//# sourceMappingURL=storage-errors.js.map