/**
 * Zod-based filter validation and parsing system
 * Replaces the complex custom tokenizer/parser with secure Zod schemas
 */
import type { FilterCondition, FilterExpression, FilterField, FilterGroup, FilterOperator, FilterValidationResult, FilterValidationConfig, LogicalOperator, ParseResult } from '../types/filters';
/**
 * Security validation functions
 */
export declare const SecurityValidator: {
    /**
     * Validates input string contains only allowed characters
     */
    validateAllowedChars(input: string): boolean;
    /**
     * Validates filter string length
     */
    validateLength(input: string): {
        isValid: boolean;
        error?: string;
    };
    /**
     * Validates individual value length and safety
     */
    validateValue(value: string): {
        isValid: boolean;
        error?: string;
    };
};
/**
 * Main filter string parsing function
 * Replaces the complex tokenizer/parser system with Zod validation
 */
export declare function parseFilterString(filterStr: string): ParseResult;
/**
 * Validate a filter condition using enhanced validation
 */
export declare function validateCondition(condition: FilterCondition): string[];
/**
 * Validate filter expression using Zod
 */
export declare function validateFilterExpression(expression: FilterExpression, config?: FilterValidationConfig): FilterValidationResult;
/**
 * Convert condition to string representation
 */
export declare function conditionToString(condition: FilterCondition): string;
/**
 * Convert group to string representation
 */
export declare function groupToString(group: FilterGroup): string;
/**
 * Convert expression to string representation
 */
export declare function expressionToString(expression: FilterExpression): string;
/**
 * Filter builder class for fluent construction
 */
export declare class FilterBuilder {
    private expression;
    private currentGroup;
    constructor();
    where(field: FilterField, operator: FilterOperator, value: unknown): FilterBuilder;
    and(): FilterBuilder;
    or(): FilterBuilder;
    group(operator?: LogicalOperator): FilterBuilder;
    groupOperator(operator: LogicalOperator): FilterBuilder;
    build(): FilterExpression;
    toString(): string;
    validate(config?: FilterValidationConfig): FilterValidationResult;
}
//# sourceMappingURL=filters.d.ts.map