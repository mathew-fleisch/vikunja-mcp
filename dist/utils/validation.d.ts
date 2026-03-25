/**
 * Comprehensive Input Sanitization and Security Validation Layer
 *
 * Provides enterprise-grade protection against:
 * - XSS attacks (script injection, HTML injection)
 * - SQL injection (UNION, boolean-based, time-based)
 * - Command injection (shell command execution)
 * - Path traversal attacks
 * - LDAP injection
 * - NoSQL injection
 * - Unicode and encoding bypasses
 * - Content Security Policy violations
 *
 * Integration: Works seamlessly with existing security.ts credential masking
 */
import type { FilterExpression, FilterField, FilterOperator, LogicalOperator } from '../types/filters';
/**
 * Server-appropriate security validation patterns
 * Created fresh each call to avoid regex state issues
 */
/**
 * Allowed characters for additional strictness (optional, can be relaxed)
 */
/**
 * Validate and sanitize a string value to prevent XSS using pattern matching + HTML escaping
 * Server-appropriate approach that avoids DOM parsing while providing comprehensive protection
 */
export declare function sanitizeString(value: string): string;
/**
 * Validate a field name against Zod schema
 */
export declare function validateField(field: string): FilterField;
/**
 * Validate an operator against Zod schema
 */
export declare function validateOperator(operator: string): FilterOperator;
/**
 * Validate a logical operator against Zod schema
 */
export declare function validateLogicalOperator(operator: string): LogicalOperator;
/**
 * Validate and normalize a value using custom logic (more comprehensive than Zod for this use case)
 */
export declare function validateValue(value: unknown): string | number | boolean | string[] | number[];
/**
 * Validate a filter condition object using Zod schema
 */
export declare function validateCondition(condition: unknown): {
    field: FilterField;
    operator: FilterOperator;
    value: string | number | boolean | string[] | number[] | null;
};
/**
 * Validate a filter expression using Zod schema with comprehensive type safety
 */
export declare function validateFilterExpression(expression: unknown): FilterExpression;
/**
 * Safely stringify JSON with comprehensive protection
 * Prevents prototype pollution and sanitizes string values
 */
export declare function safeJsonStringify(obj: unknown): string;
/**
 * Safely parse JSON with comprehensive protection
 * Prevents prototype pollution and validates against dangerous content
 */
export declare function safeJsonParse(jsonString: string): FilterExpression;
/**
 * Validate ID parameters
 */
export declare function validateId(id: number, fieldName: string): void;
/**
 * Validate and convert ID from various formats
 */
export declare function validateAndConvertId(id: unknown, fieldName: string): number;
//# sourceMappingURL=validation.d.ts.map