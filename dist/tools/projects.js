"use strict";
/**
 * Projects Tool - Backward Compatibility Layer
 *
 * This file maintains backward compatibility by re-exporting the modular
 * project operations. The actual implementation has been refactored into
 * separate modules in the ./projects/ directory.
 *
 * Refactored from 1,053-line god module into focused, single-responsibility modules:
 * - validation.ts: Input validation and hierarchy validation
 * - response-formatter.ts: Response creation and formatting
 * - crud.ts: Basic CRUD operations (list, get, create, update, delete, archive)
 * - hierarchy.ts: Complex tree operations (children, tree, breadcrumb, move)
 * - sharing.ts: Link sharing operations
 * - index.ts: Main orchestration and tool registration
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createBreadcrumbResponse = exports.createProjectTreeResponse = exports.createProjectListResponse = exports.createProjectSuccessResponse = exports.createProjectResponse = exports.MAX_PROJECT_DEPTH = exports.validateMoveConstraints = exports.getMaxSubtreeDepth = exports.calculateProjectDepth = exports.validateProjectData = exports.validateHexColor = exports.validateId = exports.authProjectShare = exports.deleteProjectShare = exports.getProjectShare = exports.listProjectShares = exports.createProjectShare = exports.moveProject = exports.getProjectBreadcrumb = exports.getProjectTree = exports.getProjectChildren = exports.unarchiveProject = exports.archiveProject = exports.deleteProject = exports.updateProject = exports.createProject = exports.getProject = exports.listProjects = exports.registerProjectTools = exports.registerProjectsTool = void 0;
// Re-export all functionality from the modular structure
var index_1 = require("./projects/index");
Object.defineProperty(exports, "registerProjectsTool", { enumerable: true, get: function () { return index_1.registerProjectsTool; } });
Object.defineProperty(exports, "registerProjectTools", { enumerable: true, get: function () { return index_1.registerProjectTools; } });
Object.defineProperty(exports, "listProjects", { enumerable: true, get: function () { return index_1.listProjects; } });
Object.defineProperty(exports, "getProject", { enumerable: true, get: function () { return index_1.getProject; } });
Object.defineProperty(exports, "createProject", { enumerable: true, get: function () { return index_1.createProject; } });
Object.defineProperty(exports, "updateProject", { enumerable: true, get: function () { return index_1.updateProject; } });
Object.defineProperty(exports, "deleteProject", { enumerable: true, get: function () { return index_1.deleteProject; } });
Object.defineProperty(exports, "archiveProject", { enumerable: true, get: function () { return index_1.archiveProject; } });
Object.defineProperty(exports, "unarchiveProject", { enumerable: true, get: function () { return index_1.unarchiveProject; } });
Object.defineProperty(exports, "getProjectChildren", { enumerable: true, get: function () { return index_1.getProjectChildren; } });
Object.defineProperty(exports, "getProjectTree", { enumerable: true, get: function () { return index_1.getProjectTree; } });
Object.defineProperty(exports, "getProjectBreadcrumb", { enumerable: true, get: function () { return index_1.getProjectBreadcrumb; } });
Object.defineProperty(exports, "moveProject", { enumerable: true, get: function () { return index_1.moveProject; } });
Object.defineProperty(exports, "createProjectShare", { enumerable: true, get: function () { return index_1.createProjectShare; } });
Object.defineProperty(exports, "listProjectShares", { enumerable: true, get: function () { return index_1.listProjectShares; } });
Object.defineProperty(exports, "getProjectShare", { enumerable: true, get: function () { return index_1.getProjectShare; } });
Object.defineProperty(exports, "deleteProjectShare", { enumerable: true, get: function () { return index_1.deleteProjectShare; } });
Object.defineProperty(exports, "authProjectShare", { enumerable: true, get: function () { return index_1.authProjectShare; } });
// Re-export validation utilities for external use
var validation_1 = require("./projects/validation");
Object.defineProperty(exports, "validateId", { enumerable: true, get: function () { return validation_1.validateId; } });
Object.defineProperty(exports, "validateHexColor", { enumerable: true, get: function () { return validation_1.validateHexColor; } });
Object.defineProperty(exports, "validateProjectData", { enumerable: true, get: function () { return validation_1.validateProjectData; } });
Object.defineProperty(exports, "calculateProjectDepth", { enumerable: true, get: function () { return validation_1.calculateProjectDepth; } });
Object.defineProperty(exports, "getMaxSubtreeDepth", { enumerable: true, get: function () { return validation_1.getMaxSubtreeDepth; } });
Object.defineProperty(exports, "validateMoveConstraints", { enumerable: true, get: function () { return validation_1.validateMoveConstraints; } });
Object.defineProperty(exports, "MAX_PROJECT_DEPTH", { enumerable: true, get: function () { return validation_1.MAX_PROJECT_DEPTH; } });
// Re-export response formatters for external use
var response_formatter_1 = require("./projects/response-formatter");
Object.defineProperty(exports, "createProjectResponse", { enumerable: true, get: function () { return response_formatter_1.createProjectResponse; } });
Object.defineProperty(exports, "createProjectSuccessResponse", { enumerable: true, get: function () { return response_formatter_1.createProjectSuccessResponse; } });
Object.defineProperty(exports, "createProjectListResponse", { enumerable: true, get: function () { return response_formatter_1.createProjectListResponse; } });
Object.defineProperty(exports, "createProjectTreeResponse", { enumerable: true, get: function () { return response_formatter_1.createProjectTreeResponse; } });
Object.defineProperty(exports, "createBreadcrumbResponse", { enumerable: true, get: function () { return response_formatter_1.createBreadcrumbResponse; } });
//# sourceMappingURL=projects.js.map