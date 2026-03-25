"use strict";
/**
 * Base types and interfaces for optimized response formatting system
 * Provides the foundation for verbosity-based field selection and size optimization
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_VERBOSITY_FIELDS = exports.FIELD_CATEGORIES = exports.SizeEstimator = exports.FieldCategory = exports.Verbosity = void 0;
/**
 * Verbosity levels for response formatting
 * Each level includes progressively more fields and detail
 */
var Verbosity;
(function (Verbosity) {
    /** Only essential identification fields - IDs, titles, basic status */
    Verbosity["MINIMAL"] = "minimal";
    /** Core operational fields - what most users need most of the time */
    Verbosity["STANDARD"] = "standard";
    /** Extended fields including relationships, metadata, timestamps */
    Verbosity["DETAILED"] = "detailed";
    /** All available fields including debug info, raw data, complete metadata */
    Verbosity["COMPLETE"] = "complete";
})(Verbosity || (exports.Verbosity = Verbosity = {}));
/**
 * Field categories for systematic organization
 * Helps determine which fields to include at each verbosity level
 */
var FieldCategory;
(function (FieldCategory) {
    /** Core identification and status fields */
    FieldCategory["CORE"] = "core";
    /** Contextual fields like descriptions, projects, labels */
    FieldCategory["CONTEXT"] = "context";
    /** Time-related fields like due dates, reminders, scheduling */
    FieldCategory["SCHEDULING"] = "scheduling";
    /** Metadata, statistics, and debug information */
    FieldCategory["METADATA"] = "metadata";
})(FieldCategory || (exports.FieldCategory = FieldCategory = {}));
/**
 * Size estimation utilities
 */
exports.SizeEstimator = {
    /**
     * Estimate the size of a value in bytes
     */
    estimateSize(value) {
        if (value === null || value === undefined) {
            return 0;
        }
        if (typeof value === 'string') {
            return value.length * 2; // UTF-16 characters are typically 2 bytes
        }
        if (typeof value === 'number') {
            return 8; // 64-bit number
        }
        if (typeof value === 'boolean') {
            return 4; // Boolean is typically stored as 4 bytes
        }
        if (typeof value === 'object') {
            if (Array.isArray(value)) {
                let total = 2; // Array overhead
                for (const item of value) {
                    total += exports.SizeEstimator.estimateSize(item);
                }
                return total;
            }
            // Object
            let size = 2; // Object overhead
            for (const [key, val] of Object.entries(value)) {
                size += key.length * 2; // Key size
                size += exports.SizeEstimator.estimateSize(val); // Value size
                size += 2; // Colon and comma/comma overhead
            }
            return size;
        }
        return 0;
    },
    /**
     * Calculate size reduction percentage
     */
    calculateReduction(originalSize, optimizedSize) {
        if (originalSize === 0)
            return 0;
        return Math.round(((originalSize - optimizedSize) / originalSize) * 100);
    }
};
/**
 * Field categorization mapping for common Vikunja fields
 */
exports.FIELD_CATEGORIES = {
    // Core fields (always included in minimal)
    CORE_FIELDS: [
        'id', 'title', 'done', 'status', 'success', 'operation', 'message'
    ],
    // Context fields (included in standard and above)
    CONTEXT_FIELDS: [
        'description', 'project_id', 'project', 'labels', 'assignees',
        'creator', 'created_by', 'priority', 'identifier'
    ],
    // Scheduling fields (included in detailed and above)
    SCHEDULING_FIELDS: [
        'due_date', 'start_date', 'end_date', 'reminders', 'created_at',
        'updated_at', 'completed_at', 'repeat_after'
    ],
    // Metadata fields (included in complete only)
    METADATA_FIELDS: [
        'hex_color', 'index', 'kanban_position', 'position', 'bucket_id',
        'parent_task_id', 'related_tasks', 'attachments', 'comments',
        'background_information', 'subscription', 'is_favorite'
    ]
};
/**
 * Default verbosity field mappings
 */
exports.DEFAULT_VERBOSITY_FIELDS = {
    [Verbosity.MINIMAL]: [
        ...exports.FIELD_CATEGORIES.CORE_FIELDS
    ],
    [Verbosity.STANDARD]: [
        ...exports.FIELD_CATEGORIES.CORE_FIELDS,
        ...exports.FIELD_CATEGORIES.CONTEXT_FIELDS
    ],
    [Verbosity.DETAILED]: [
        ...exports.FIELD_CATEGORIES.CORE_FIELDS,
        ...exports.FIELD_CATEGORIES.CONTEXT_FIELDS,
        ...exports.FIELD_CATEGORIES.SCHEDULING_FIELDS
    ],
    [Verbosity.COMPLETE]: [
        ...exports.FIELD_CATEGORIES.CORE_FIELDS,
        ...exports.FIELD_CATEGORIES.CONTEXT_FIELDS,
        ...exports.FIELD_CATEGORIES.SCHEDULING_FIELDS,
        ...exports.FIELD_CATEGORIES.METADATA_FIELDS
    ]
};
//# sourceMappingURL=base.js.map