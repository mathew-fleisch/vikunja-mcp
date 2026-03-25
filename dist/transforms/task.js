"use strict";
/**
 * Task-specific transformers for different verbosity levels
 * Handles transformation of Vikunja task objects based on verbosity settings
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultTaskTransformer = exports.TaskTransformer = void 0;
exports.transformTask = transformTask;
exports.transformTasks = transformTasks;
exports.createMinimalTask = createMinimalTask;
exports.createStandardTask = createStandardTask;
exports.createDetailedTask = createDetailedTask;
exports.createCompleteTask = createCompleteTask;
const base_1 = require("./base");
const field_selector_1 = require("./field-selector");
/**
 * Task transformer class
 */
class TaskTransformer {
    /**
     * Transform a single task based on configuration
     */
    transformTask(task, config) {
        const startTime = Date.now();
        // Get available fields from the task
        const availableFields = Object.keys(task).filter(key => typeof key === 'string');
        // Select fields based on configuration
        const fieldSelection = field_selector_1.defaultFieldSelector.selectFields(config, availableFields);
        // Transform the task
        const optimizedTask = this.applyTransformations(task, fieldSelection.fieldDefinitions);
        const originalSize = base_1.SizeEstimator.estimateSize(task);
        const optimizedSize = base_1.SizeEstimator.estimateSize(optimizedTask);
        const processingTime = Date.now() - startTime;
        return {
            data: optimizedTask,
            metrics: {
                originalSize,
                optimizedSize,
                reductionPercentage: base_1.SizeEstimator.calculateReduction(originalSize, optimizedSize),
                fieldsIncluded: fieldSelection.includedFields.length,
                totalFields: availableFields.length,
                fieldInclusionPercentage: Math.round((fieldSelection.includedFields.length / availableFields.length) * 100)
            },
            metadata: {
                verbosity: config.verbosity,
                categoriesIncluded: fieldSelection.activeCategories,
                timestamp: new Date().toISOString(),
                processingTimeMs: processingTime
            }
        };
    }
    /**
     * Transform multiple tasks
     */
    transformTasks(tasks, config) {
        const startTime = Date.now();
        const transformedTasks = tasks.map(task => {
            const taskResult = this.transformTask(task, config);
            return taskResult.data;
        });
        const processingTime = Date.now() - startTime;
        // Calculate combined metrics
        const totalOriginalSize = tasks.reduce((sum, task) => sum + base_1.SizeEstimator.estimateSize(task), 0);
        const totalOptimizedSize = transformedTasks.reduce((sum, task) => sum + base_1.SizeEstimator.estimateSize(task), 0);
        // Get unique available fields across all tasks
        const allAvailableFields = new Set();
        tasks.forEach(task => Object.keys(task).forEach(field => allAvailableFields.add(field)));
        const fieldSelection = field_selector_1.defaultFieldSelector.selectFields(config, Array.from(allAvailableFields));
        return {
            data: transformedTasks,
            metrics: {
                originalSize: totalOriginalSize,
                optimizedSize: totalOptimizedSize,
                reductionPercentage: base_1.SizeEstimator.calculateReduction(totalOriginalSize, totalOptimizedSize),
                fieldsIncluded: fieldSelection.includedFields.length,
                totalFields: allAvailableFields.size,
                fieldInclusionPercentage: Math.round((fieldSelection.includedFields.length / allAvailableFields.size) * 100)
            },
            metadata: {
                verbosity: config.verbosity,
                categoriesIncluded: fieldSelection.activeCategories,
                timestamp: new Date().toISOString(),
                processingTimeMs: processingTime
            }
        };
    }
    /**
     * Apply field transformations to a task
     */
    applyTransformations(task, fieldDefinitions) {
        const optimizedTask = {};
        fieldDefinitions.forEach(fieldDef => {
            const sourceValue = task[fieldDef.fieldName];
            if (sourceValue !== undefined && sourceValue !== null) {
                // Apply field transformation if available
                let transformedValue = sourceValue;
                if (fieldDef.transformer) {
                    transformedValue = fieldDef.transformer(sourceValue, task);
                }
                else {
                    // Apply default transformations based on field type
                    transformedValue = this.applyDefaultTransformation(fieldDef.fieldName, sourceValue);
                }
                // Use target name if specified, otherwise use field name
                const targetName = fieldDef.targetName || fieldDef.fieldName;
                optimizedTask[targetName] = transformedValue;
            }
        });
        // Ensure required fields are present
        if (optimizedTask.id === undefined)
            optimizedTask.id = task.id;
        if (optimizedTask.title === undefined)
            optimizedTask.title = task.title;
        return optimizedTask;
    }
    /**
     * Apply default transformations for common fields
     */
    applyDefaultTransformation(fieldName, value) {
        switch (fieldName) {
            case 'done':
                return value;
            case 'priority':
                return value;
            case 'due_date':
            case 'start_date':
            case 'end_date':
                if (!value)
                    return undefined;
                return new Date(value).toISOString();
            case 'created_at':
            case 'updated_at':
            case 'completed_at':
                if (!value)
                    return undefined;
                return new Date(value).toISOString();
            case 'description':
                return value;
            case 'project_id':
                return value;
            case 'hex_color':
                return value;
            case 'position':
            case 'index':
                return typeof value === 'number' ? value : parseInt(String(value), 10);
            default:
                return value;
        }
    }
    /**
     * Create a minimal task representation
     */
    static createMinimalTask(task) {
        return {
            id: task.id,
            title: task.title,
            done: task.done
        };
    }
    /**
     * Create a standard task representation
     */
    static createStandardTask(task) {
        const result = {
            id: task.id,
            title: task.title,
            done: task.done,
            priority: task.priority
        };
        if (task.description !== undefined) {
            result.description = task.description;
        }
        if (task.project_id !== undefined) {
            result.project_id = task.project_id;
        }
        return result;
    }
    /**
     * Create a detailed task representation
     */
    static createDetailedTask(task) {
        const result = {
            id: task.id,
            title: task.title,
            done: task.done,
            priority: task.priority
        };
        if (task.description !== undefined) {
            result.description = task.description;
        }
        if (task.due_date) {
            result.due_date = new Date(task.due_date).toISOString();
        }
        if (task.created_at) {
            result.created_at = new Date(task.created_at).toISOString();
        }
        if (task.updated_at) {
            result.updated_at = new Date(task.updated_at).toISOString();
        }
        if (task.project_id !== undefined) {
            result.project_id = task.project_id;
        }
        if (task.hex_color !== undefined) {
            result.hex_color = task.hex_color;
        }
        return result;
    }
    /**
     * Create a complete task representation
     */
    static createCompleteTask(task) {
        // Transform subtasks to IDs for optimized version
        const { subtasks, ...taskWithoutSubtasks } = task;
        const optimizedTaskData = {
            ...taskWithoutSubtasks,
            ...(subtasks && { subtasks: subtasks.map(subtask => subtask.id) })
        };
        const completeTask = optimizedTaskData;
        // Normalize date fields
        ['due_date', 'start_date', 'end_date', 'created_at', 'updated_at', 'completed_at'].forEach(dateField => {
            if (completeTask[dateField]) {
                completeTask[dateField] = new Date(completeTask[dateField]).toISOString();
            }
        });
        return completeTask;
    }
}
exports.TaskTransformer = TaskTransformer;
/**
 * Default task transformer instance
 */
exports.defaultTaskTransformer = new TaskTransformer();
/**
 * Utility functions for quick task transformation
 */
function transformTask(task, verbosity) {
    const config = { verbosity };
    return exports.defaultTaskTransformer.transformTask(task, config);
}
function transformTasks(tasks, verbosity) {
    const config = { verbosity };
    return exports.defaultTaskTransformer.transformTasks(tasks, config);
}
/**
 * Quick transformation functions for common verbosity levels
 */
function createMinimalTask(task) {
    return TaskTransformer.createMinimalTask(task);
}
function createStandardTask(task) {
    return TaskTransformer.createStandardTask(task);
}
function createDetailedTask(task) {
    return TaskTransformer.createDetailedTask(task);
}
function createCompleteTask(task) {
    return TaskTransformer.createCompleteTask(task);
}
//# sourceMappingURL=task.js.map