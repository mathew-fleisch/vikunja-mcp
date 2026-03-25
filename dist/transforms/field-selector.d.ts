/**
 * Field selector with verbosity-based logic
 * Handles intelligent field selection based on verbosity levels and overrides
 */
import type { FieldDefinition, TransformerConfig } from './base';
import { FieldCategory } from './base';
/**
 * Field selection result
 */
export interface FieldSelectionResult {
    includedFields: string[];
    excludedFields: string[];
    activeCategories: FieldCategory[];
    fieldDefinitions: FieldDefinition[];
}
/**
 * Field selector class for verbosity-based field selection
 */
export declare class FieldSelector {
    private fieldDefinitions;
    constructor();
    private initializeDefaultFieldDefinitions;
    selectFields(config: TransformerConfig, availableFields: string[]): FieldSelectionResult;
    private inferFieldCategory;
}
export declare const defaultFieldSelector: FieldSelector;
//# sourceMappingURL=field-selector.d.ts.map