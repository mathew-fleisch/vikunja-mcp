/**
 * Validation utilities for task operations
 */
import type { Task } from 'node-vikunja';
import { validateId as validateSharedId } from '../../utils/validation';
/**
 * Validates that a date string is in valid ISO 8601 format
 */
export declare function validateDateString(date: string, fieldName: string): void;
/**
 * Validates that an ID is a positive integer
 * @deprecated Use validateSharedId from '../../../utils/validation' instead
 */
export declare const validateId: typeof validateSharedId;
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
export declare function convertRepeatConfiguration(repeatAfter?: number, repeatMode?: 'day' | 'week' | 'month' | 'year'): {
    repeat_after?: number;
    repeat_mode?: number;
};
/**
 * Process an array in batches
 */
export declare function processBatches<T, R>(items: T[], batchSize: number, processor: (batch: T[]) => Promise<R[]>): Promise<R[]>;
/**
 * Apply field update to a task object for bulk operations
 * Maps field names to their corresponding task properties
 *
 * @param task - The task object to update (will be mutated)
 * @param field - The field name to update (optional, will be checked)
 * @param value - The new value
 * @returns The same task object with the field applied
 */
export declare function applyFieldUpdate(task: Task, field: string | undefined, value: unknown): Task;
//# sourceMappingURL=validation.d.ts.map