/**
 * Filter Serializer
 *
 * Handles serialization and validation of filter expressions
 * with proper type safety for the storage layer.
 */
import type { FilterExpression } from '../../types/filters';
export declare class FilterSerializer {
    /**
     * Validates if an object is a proper filter expression
     */
    private isValidExpression;
    /**
     * Validates if an object is a proper filter group
     */
    private isValidGroup;
    /**
     * Validates if an object is a proper filter condition
     */
    private isValidCondition;
    /**
     * Serialize a filter expression to JSON string
     */
    serialize(expression: FilterExpression): string;
    /**
     * Deserialize a JSON string to filter expression
     */
    deserialize(data: string): FilterExpression;
    /**
     * Validate filter expression structure
     */
    validate(expression: unknown): {
        valid: boolean;
        errors: string[];
    };
    /**
     * Validate a filter group
     */
    private validateGroup;
    /**
     * Validate a filter condition
     */
    private validateCondition;
}
//# sourceMappingURL=FilterSerializer.d.ts.map