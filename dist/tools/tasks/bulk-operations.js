"use strict";
/**
 * Bulk operations for tasks with performance optimizations
 *
 * This file maintains backward compatibility while using the simplified implementation.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.bulkCreateTasks = exports.bulkDeleteTasks = exports.bulkUpdateTasks = void 0;
var bulk_operations_simplified_1 = require("./bulk-operations-simplified");
Object.defineProperty(exports, "bulkUpdateTasks", { enumerable: true, get: function () { return bulk_operations_simplified_1.bulkUpdateTasks; } });
Object.defineProperty(exports, "bulkDeleteTasks", { enumerable: true, get: function () { return bulk_operations_simplified_1.bulkDeleteTasks; } });
Object.defineProperty(exports, "bulkCreateTasks", { enumerable: true, get: function () { return bulk_operations_simplified_1.bulkCreateTasks; } });
//# sourceMappingURL=bulk-operations.js.map