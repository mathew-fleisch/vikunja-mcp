"use strict";
/**
 * Project Validation Module
 * Handles all validation logic for project operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateId = exports.MAX_PROJECT_DEPTH = void 0;
exports.validateHexColor = validateHexColor;
exports.calculateProjectDepth = calculateProjectDepth;
exports.getMaxSubtreeDepth = getMaxSubtreeDepth;
exports.validateMoveConstraints = validateMoveConstraints;
exports.validateProjectData = validateProjectData;
const types_1 = require("../../types");
const validation_1 = require("../../utils/validation");
/**
 * Maximum allowed depth for project hierarchy to prevent excessive nesting
 */
exports.MAX_PROJECT_DEPTH = 10;
/**
 * Validates that an ID is a positive integer
 */
exports.validateId = validation_1.validateId;
/**
 * Validates that a hex color is in the correct format (#RRGGBB)
 */
function validateHexColor(hexColor) {
    // Validates hex color in format #RRGGBB (6 hex digits)
    if (!/^#[0-9A-Fa-f]{6}$/.test(hexColor)) {
        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Invalid hex color format. Expected format: #RRGGBB (e.g., #4287f5, #FF0000, #00ff00)');
    }
}
/**
 * Calculates the depth of a project in the hierarchy
 */
function calculateProjectDepth(projectId, allProjects) {
    let depth = 0;
    let currentId = projectId;
    const visitedIds = new Set();
    while (currentId !== undefined) {
        if (visitedIds.has(currentId)) {
            throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, 'Circular reference detected in project hierarchy');
        }
        visitedIds.add(currentId);
        const project = allProjects.find((p) => p.id === currentId);
        if (!project) {
            break;
        }
        currentId = typeof project.parent_project_id === 'number' ? project.parent_project_id : undefined;
        depth++;
    }
    return depth;
}
/**
 * Gets the maximum depth of a project's subtree
 */
function getMaxSubtreeDepth(projectId, allProjects) {
    const visited = new Set();
    function dfs(currentId, currentDepth) {
        if (visited.has(currentId)) {
            throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, 'Circular reference detected in project hierarchy');
        }
        if (currentDepth > exports.MAX_PROJECT_DEPTH) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Project hierarchy depth exceeds maximum allowed depth of ${exports.MAX_PROJECT_DEPTH}`);
        }
        visited.add(currentId);
        let maxDepth = currentDepth;
        const children = allProjects.filter((p) => p.parent_project_id === currentId);
        for (const child of children) {
            if (child.id === undefined) {
                continue; // Skip children without valid IDs
            }
            const childDepth = dfs(child.id, currentDepth + 1);
            maxDepth = Math.max(maxDepth, childDepth);
        }
        return maxDepth;
    }
    return dfs(projectId, 0);
}
/**
 * Validates move constraints for a project
 */
function validateMoveConstraints(projectId, newParentId, allProjects) {
    if (newParentId === projectId) {
        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Cannot move a project to be its own parent');
    }
    // Check if moving would create a circular reference
    const updatedProjects = allProjects.map((p) => p.id === projectId ? { ...p, parent_project_id: newParentId } : p);
    try {
        getMaxSubtreeDepth(projectId, updatedProjects);
    }
    catch (error) {
        if (error instanceof types_1.MCPError && error.code === types_1.ErrorCode.INTERNAL_ERROR) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Move would create a circular reference in project hierarchy');
        }
        throw error;
    }
}
/**
 * Validates project create/update data
 */
function validateProjectData(data, allProjects) {
    if (data.title !== undefined) {
        if (typeof data.title !== 'string' || data.title.trim().length === 0) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project title must be a non-empty string');
        }
        if (data.title.length > 250) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project title must not exceed 250 characters');
        }
    }
    if (data.hexColor !== undefined) {
        validateHexColor(data.hexColor);
    }
    if (data.parentProjectId !== undefined && allProjects) {
        (0, exports.validateId)(data.parentProjectId, 'parentProjectId');
        const parentProject = allProjects.find((p) => p.id === data.parentProjectId);
        if (!parentProject) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Parent project with ID ${data.parentProjectId} not found`);
        }
    }
}
//# sourceMappingURL=validation.js.map