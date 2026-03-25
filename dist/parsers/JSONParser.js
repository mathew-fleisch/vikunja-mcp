"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.importedTaskSchema = void 0;
exports.parseJSONInput = parseJSONInput;
const zod_1 = require("zod");
const types_1 = require("../types");
/* ===================================================================
 * TYPE DEFINITIONS & SCHEMAS
 * Zod schemas and TypeScript interfaces for imported tasks from JSON
 * =================================================================== */
/**
 * Zod schema for validating imported task data from JSON
 * Defines the structure and validation rules for task objects
 */
exports.importedTaskSchema = zod_1.z.object({
    title: zod_1.z.string().min(1),
    description: zod_1.z.string().optional(),
    done: zod_1.z.boolean().optional(),
    dueDate: zod_1.z.string().optional(),
    priority: zod_1.z.number().optional(),
    labels: zod_1.z.array(zod_1.z.string()).optional(),
    assignees: zod_1.z.array(zod_1.z.string()).optional(),
    startDate: zod_1.z.string().optional(),
    endDate: zod_1.z.string().optional(),
    hexColor: zod_1.z
        .string()
        .regex(/^#[0-9A-Fa-f]{6}$/)
        .optional(),
    percentDone: zod_1.z.number().min(0).max(100).optional(),
    repeatAfter: zod_1.z.number().optional(),
    repeatMode: zod_1.z.number().optional(),
    reminders: zod_1.z.array(zod_1.z.string()).optional(),
}).strict(); // Reject unknown properties
/* ===================================================================
 * JSON PARSING FUNCTIONS
 * Functions for parsing and validating JSON input data
 * =================================================================== */
/**
 * Parses JSON input and normalizes to array of ImportedTask objects.
 * Handles both single task objects and arrays of tasks.
 * Validates each task against importedTaskSchema.
 *
 * @param data - JSON string containing task data
 * @returns Array of validated ImportedTask objects
 * @throws {MCPError} If JSON is malformed or validation fails
 *
 * @example
 * parseJSONInput('{"title": "Task 1"}')
 * // Returns: [{title: "Task 1"}]
 *
 * parseJSONInput('[{"title": "Task 1"}, {"title": "Task 2"}]')
 * // Returns: [{title: "Task 1"}, {title: "Task 2"}]
 */
function parseJSONInput(data) {
    try {
        const parsed = JSON.parse(data);
        const taskArray = Array.isArray(parsed) ? parsed : [parsed];
        const tasks = [];
        for (const task of taskArray) {
            const validatedTask = exports.importedTaskSchema.parse(task);
            tasks.push(validatedTask);
        }
        return tasks;
    }
    catch (error) {
        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Invalid JSON data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
//# sourceMappingURL=JSONParser.js.map