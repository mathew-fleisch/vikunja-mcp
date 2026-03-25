import { z } from 'zod';
/**
 * Zod schema for validating imported task data from JSON
 * Defines the structure and validation rules for task objects
 */
export declare const importedTaskSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    done: z.ZodOptional<z.ZodBoolean>;
    dueDate: z.ZodOptional<z.ZodString>;
    priority: z.ZodOptional<z.ZodNumber>;
    labels: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    assignees: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    startDate: z.ZodOptional<z.ZodString>;
    endDate: z.ZodOptional<z.ZodString>;
    hexColor: z.ZodOptional<z.ZodString>;
    percentDone: z.ZodOptional<z.ZodNumber>;
    repeatAfter: z.ZodOptional<z.ZodNumber>;
    repeatMode: z.ZodOptional<z.ZodNumber>;
    reminders: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strict", z.ZodTypeAny, {
    title: string;
    done?: boolean | undefined;
    priority?: number | undefined;
    description?: string | undefined;
    labels?: string[] | undefined;
    percentDone?: number | undefined;
    dueDate?: string | undefined;
    assignees?: string[] | undefined;
    reminders?: string[] | undefined;
    repeatAfter?: number | undefined;
    repeatMode?: number | undefined;
    hexColor?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
}, {
    title: string;
    done?: boolean | undefined;
    priority?: number | undefined;
    description?: string | undefined;
    labels?: string[] | undefined;
    percentDone?: number | undefined;
    dueDate?: string | undefined;
    assignees?: string[] | undefined;
    reminders?: string[] | undefined;
    repeatAfter?: number | undefined;
    repeatMode?: number | undefined;
    hexColor?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
}>;
/**
 * TypeScript type inferred from the importedTaskSchema
 * Represents a valid task object that can be imported
 */
export type ImportedTask = z.infer<typeof importedTaskSchema>;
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
export declare function parseJSONInput(data: string): ImportedTask[];
//# sourceMappingURL=JSONParser.d.ts.map