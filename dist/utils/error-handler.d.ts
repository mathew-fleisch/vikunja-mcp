/**
 * Simplified Error Handling using Zod + Security Patterns
 *
 * Replaces 461 lines of custom error handling with concise,
 * secure patterns using Zod validation and minimal sanitization.
 */
import { z } from 'zod';
import { MCPError } from '../types/errors';
export declare const handleStatusCodeError: (error: unknown, operation: string, resourceId?: string | number, customMessage?: string) => MCPError;
export declare const transformApiError: (error: unknown, context: string) => MCPError;
export declare const wrapToolError: (error: unknown, toolName: string, operation: string, resourceId?: string | number, customMessage?: string) => MCPError;
export declare const createAuthRequiredError: (operation?: string) => MCPError;
export declare const wrapAuthError: (error: unknown, operation: string) => MCPError;
export declare const createValidationError: (message: string) => MCPError;
export declare const createInternalError: (message: string, originalError?: unknown) => MCPError;
export declare const handleFetchError: (error: unknown, operation: string) => MCPError;
export declare function isMCPError(error: unknown): error is MCPError;
export declare function hasStatusCode(error: unknown): error is {
    statusCode: number;
};
export declare const ErrorSchema: z.ZodObject<{
    message: z.ZodString;
    statusCode: z.ZodOptional<z.ZodNumber>;
    code: z.ZodOptional<z.ZodString>;
    stack: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    message: string;
    statusCode?: number | undefined;
    code?: string | undefined;
    stack?: string | undefined;
}, {
    message: string;
    statusCode?: number | undefined;
    code?: string | undefined;
    stack?: string | undefined;
}>;
export type ValidationError = z.infer<typeof ErrorSchema>;
//# sourceMappingURL=error-handler.d.ts.map