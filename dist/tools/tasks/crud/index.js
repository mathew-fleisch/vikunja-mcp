"use strict";
/**
 * CRUD Operations for Tasks
 * Centralized exports for all task CRUD operations with clean modular architecture
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTaskResponse = exports.getTask = exports.deleteTask = exports.updateTask = exports.createTask = void 0;
// Export all service functions with their original signatures for backward compatibility
var TaskCreationService_1 = require("./TaskCreationService");
Object.defineProperty(exports, "createTask", { enumerable: true, get: function () { return TaskCreationService_1.createTask; } });
var TaskUpdateService_1 = require("./TaskUpdateService");
Object.defineProperty(exports, "updateTask", { enumerable: true, get: function () { return TaskUpdateService_1.updateTask; } });
var TaskDeletionService_1 = require("./TaskDeletionService");
Object.defineProperty(exports, "deleteTask", { enumerable: true, get: function () { return TaskDeletionService_1.deleteTask; } });
var TaskReadService_1 = require("./TaskReadService");
Object.defineProperty(exports, "getTask", { enumerable: true, get: function () { return TaskReadService_1.getTask; } });
// Export the response formatter for use in other modules
var TaskResponseFormatter_1 = require("./TaskResponseFormatter");
Object.defineProperty(exports, "createTaskResponse", { enumerable: true, get: function () { return TaskResponseFormatter_1.createTaskResponse; } });
//# sourceMappingURL=index.js.map