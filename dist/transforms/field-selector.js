"use strict";
/**
 * Field selector with verbosity-based logic
 * Handles intelligent field selection based on verbosity levels and overrides
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultFieldSelector = exports.FieldSelector = void 0;
const base_1 = require("./base");
const base_2 = require("./base");
/**
 * Field selector class for verbosity-based field selection
 */
class FieldSelector {
    fieldDefinitions = new Map();
    constructor() {
        this.initializeDefaultFieldDefinitions();
    }
    initializeDefaultFieldDefinitions() {
        const coreFields = [
            { fieldName: 'id', category: base_1.FieldCategory.CORE, minVerbosity: base_1.Verbosity.MINIMAL },
            { fieldName: 'title', category: base_1.FieldCategory.CORE, minVerbosity: base_1.Verbosity.MINIMAL },
            { fieldName: 'done', category: base_1.FieldCategory.CORE, minVerbosity: base_1.Verbosity.MINIMAL },
            { fieldName: 'status', category: base_1.FieldCategory.CORE, minVerbosity: base_1.Verbosity.MINIMAL },
        ];
        const contextFields = [
            { fieldName: 'description', category: base_1.FieldCategory.CONTEXT, minVerbosity: base_1.Verbosity.STANDARD },
            { fieldName: 'project_id', category: base_1.FieldCategory.CONTEXT, minVerbosity: base_1.Verbosity.STANDARD },
            { fieldName: 'priority', category: base_1.FieldCategory.CONTEXT, minVerbosity: base_1.Verbosity.STANDARD },
        ];
        const schedulingFields = [
            { fieldName: 'due_date', category: base_1.FieldCategory.SCHEDULING, minVerbosity: base_1.Verbosity.DETAILED },
            { fieldName: 'created_at', category: base_1.FieldCategory.SCHEDULING, minVerbosity: base_1.Verbosity.DETAILED },
            { fieldName: 'updated_at', category: base_1.FieldCategory.SCHEDULING, minVerbosity: base_1.Verbosity.DETAILED },
        ];
        const metadataFields = [
            { fieldName: 'hex_color', category: base_1.FieldCategory.METADATA, minVerbosity: base_1.Verbosity.COMPLETE },
            { fieldName: 'position', category: base_1.FieldCategory.METADATA, minVerbosity: base_1.Verbosity.COMPLETE },
            { fieldName: 'index', category: base_1.FieldCategory.METADATA, minVerbosity: base_1.Verbosity.COMPLETE },
        ];
        [...coreFields, ...contextFields, ...schedulingFields, ...metadataFields].forEach(field => {
            this.fieldDefinitions.set(field.fieldName, field);
        });
    }
    selectFields(config, availableFields) {
        const verbosityFields = base_2.DEFAULT_VERBOSITY_FIELDS[config.verbosity] || [];
        const selectedFields = new Set([...verbosityFields]);
        if (config.fieldOverrides?.include) {
            config.fieldOverrides.include.forEach(field => selectedFields.add(field));
        }
        if (config.fieldOverrides?.exclude) {
            config.fieldOverrides.exclude.forEach(field => selectedFields.delete(field));
        }
        const finalSelectedFields = Array.from(selectedFields).filter(field => availableFields.includes(field));
        const excludedFields = availableFields.filter(field => !finalSelectedFields.includes(field));
        const fieldDefinitions = finalSelectedFields.map(fieldName => {
            const existingDef = this.fieldDefinitions.get(fieldName);
            if (existingDef) {
                return existingDef;
            }
            return {
                fieldName,
                category: this.inferFieldCategory(fieldName),
                minVerbosity: base_1.Verbosity.STANDARD
            };
        });
        const activeCategories = new Set();
        fieldDefinitions.forEach(def => activeCategories.add(def.category));
        return {
            includedFields: finalSelectedFields,
            excludedFields,
            activeCategories: Array.from(activeCategories),
            fieldDefinitions
        };
    }
    inferFieldCategory(fieldName) {
        const lowerFieldName = fieldName.toLowerCase();
        if (['id', 'title', 'done', 'status'].includes(lowerFieldName)) {
            return base_1.FieldCategory.CORE;
        }
        if (lowerFieldName.includes('date') || lowerFieldName.includes('time')) {
            return base_1.FieldCategory.SCHEDULING;
        }
        if (['description', 'project', 'priority'].includes(lowerFieldName)) {
            return base_1.FieldCategory.CONTEXT;
        }
        return base_1.FieldCategory.METADATA;
    }
}
exports.FieldSelector = FieldSelector;
exports.defaultFieldSelector = new FieldSelector();
//# sourceMappingURL=field-selector.js.map