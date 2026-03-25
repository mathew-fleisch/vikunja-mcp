"use strict";
/**
 * Main transformer exports
 * Centralized access to all transformation components
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateReduction = exports.estimateSize = exports.calculateSizeMetrics = exports.defaultSizeCalculator = exports.SizeCalculator = exports.transformTasks = exports.transformTask = exports.defaultTaskTransformer = exports.TaskTransformer = exports.defaultFieldSelector = exports.FieldSelector = exports.SizeEstimator = exports.FieldCategory = exports.Verbosity = void 0;
// Base types and utilities
__exportStar(require("./base"), exports);
// Field selection system
__exportStar(require("./field-selector"), exports);
// Task-specific transformers
__exportStar(require("./task"), exports);
// Size calculation and monitoring
__exportStar(require("./size-calculator"), exports);
// Re-export commonly used items for convenience
var base_1 = require("./base");
Object.defineProperty(exports, "Verbosity", { enumerable: true, get: function () { return base_1.Verbosity; } });
Object.defineProperty(exports, "FieldCategory", { enumerable: true, get: function () { return base_1.FieldCategory; } });
var base_2 = require("./base");
Object.defineProperty(exports, "SizeEstimator", { enumerable: true, get: function () { return base_2.SizeEstimator; } });
var field_selector_1 = require("./field-selector");
Object.defineProperty(exports, "FieldSelector", { enumerable: true, get: function () { return field_selector_1.FieldSelector; } });
Object.defineProperty(exports, "defaultFieldSelector", { enumerable: true, get: function () { return field_selector_1.defaultFieldSelector; } });
var task_1 = require("./task");
Object.defineProperty(exports, "TaskTransformer", { enumerable: true, get: function () { return task_1.TaskTransformer; } });
Object.defineProperty(exports, "defaultTaskTransformer", { enumerable: true, get: function () { return task_1.defaultTaskTransformer; } });
Object.defineProperty(exports, "transformTask", { enumerable: true, get: function () { return task_1.transformTask; } });
Object.defineProperty(exports, "transformTasks", { enumerable: true, get: function () { return task_1.transformTasks; } });
var size_calculator_1 = require("./size-calculator");
Object.defineProperty(exports, "SizeCalculator", { enumerable: true, get: function () { return size_calculator_1.SizeCalculator; } });
Object.defineProperty(exports, "defaultSizeCalculator", { enumerable: true, get: function () { return size_calculator_1.defaultSizeCalculator; } });
Object.defineProperty(exports, "calculateSizeMetrics", { enumerable: true, get: function () { return size_calculator_1.calculateSizeMetrics; } });
Object.defineProperty(exports, "estimateSize", { enumerable: true, get: function () { return size_calculator_1.estimateSize; } });
Object.defineProperty(exports, "calculateReduction", { enumerable: true, get: function () { return size_calculator_1.calculateReduction; } });
//# sourceMappingURL=index.js.map