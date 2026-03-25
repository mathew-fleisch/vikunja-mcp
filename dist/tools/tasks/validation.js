"use strict";
/**
 * Validation utilities for task operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateId = void 0;
exports.validateDateString = validateDateString;
exports.convertRepeatConfiguration = convertRepeatConfiguration;
exports.processBatches = processBatches;
exports.applyFieldUpdate = applyFieldUpdate;
const types_1 = require("../../types");
const validation_1 = require("../../utils/validation");
/**
 * Validates that a date string is in valid ISO 8601 format
 */
function validateDateString(date, fieldName) {
    const parsed = new Date(date);
    if (isNaN(parsed.getTime())) {
        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `${fieldName} must be a valid ISO 8601 date string (e.g., 2024-05-24T10:00:00Z)`);
    }
}
/**
 * Validates that an ID is a positive integer
 * @deprecated Use validateSharedId from '../../../utils/validation' instead
 */
exports.validateId = validation_1.validateId;
/**
 * Convert repeat configuration from user-friendly format to Vikunja API format
 *
 * Vikunja API expects:
 * - repeat_after: time in seconds
 * - repeat_mode: 0 = default (use repeat_after), 1 = monthly, 2 = from current date
 *
 * We accept:
 * - repeatAfter: number (interpreted based on repeatMode)
 * - repeatMode: 'day' | 'week' | 'month' | 'year'
 */
function convertRepeatConfiguration(repeatAfter, repeatMode) {
    const result = {};
    if (repeatMode === 'month') {
        // For monthly repeat, use repeat_mode = 1 (ignores repeat_after)
        result.repeat_mode = 1;
        // Still set repeat_after for consistency, though it will be ignored
        if (repeatAfter !== undefined) {
            result.repeat_after = repeatAfter * 30 * 24 * 60 * 60; // Approximate month in seconds
        }
    }
    else if (repeatAfter !== undefined) {
        // For other modes, use repeat_mode = 0 and convert to seconds
        result.repeat_mode = 0;
        switch (repeatMode) {
            case 'day':
                result.repeat_after = repeatAfter * 24 * 60 * 60; // Days to seconds
                break;
            case 'week':
                result.repeat_after = repeatAfter * 7 * 24 * 60 * 60; // Weeks to seconds
                break;
            case 'year':
                result.repeat_after = repeatAfter * 365 * 24 * 60 * 60; // Years to seconds (approximate)
                break;
            default:
                // If no mode specified, assume the value is already in seconds
                result.repeat_after = repeatAfter;
        }
    }
    return result;
}
/**
 * Process an array in batches
 */
async function processBatches(items, batchSize, processor) {
    const results = [];
    for (let i = 0; i < items.length; i += batchSize) {
        const batch = items.slice(i, i + batchSize);
        const batchResults = await processor(batch);
        results.push(...batchResults);
    }
    return results;
}
/**
 * Apply field update to a task object for bulk operations
 * Maps field names to their corresponding task properties
 *
 * @param task - The task object to update (will be mutated)
 * @param field - The field name to update (optional, will be checked)
 * @param value - The new value
 * @returns The same task object with the field applied
 */
function applyFieldUpdate(task, field, value) {
    if (!field)
        return task;
    switch (field) {
        case 'done':
            task.done = value;
            break;
        case 'priority':
            task.priority = value;
            break;
        case 'due_date':
            task.due_date = value;
            break;
        case 'project_id':
            task.project_id = value;
            break;
        case 'repeat_after':
            task.repeat_after = value;
            break;
        case 'repeat_mode':
            task.repeat_mode = value;
            break;
        case 'assignees':
        case 'labels':
            // These are handled separately with special API calls
            break;
        default:
            // Unknown field - leave task unchanged
            break;
    }
    return task;
}
//# sourceMappingURL=validation.js.map