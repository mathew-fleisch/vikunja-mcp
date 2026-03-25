/**
 * Unicode Fix Utility
 *
 * Handles literal unicode escape sequences in data that may come from
 * API responses containing escaped unicode characters.
 */
/**
 * Check if a string contains literal unicode escape sequences
 */
export declare function hasLiteralUnicodeEscapes(input: unknown): boolean;
/**
 * Fix literal unicode escape sequences in a string
 */
export declare function fixLiteralUnicodeEscapes(input: unknown): unknown;
/**
 * Fix literal unicode escape sequences in nested data structures
 */
export declare function fixLiteralUnicodeEscapesInData(input: unknown): unknown;
//# sourceMappingURL=unicode-fix.d.ts.map