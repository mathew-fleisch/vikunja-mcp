"use strict";
/**
 * Assignee validation service
 * Handles input validation for assignee operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssigneeValidationService = void 0;
const types_1 = require("../../../types");
const validation_1 = require("../validation");
/**
 * Service for validating assignee operation inputs
 */
exports.AssigneeValidationService = {
    /**
     * Validate input for assign operations
     */
    validateAssignInput(args) {
        if (!args.id) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for assign operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        if (!args.assignees || args.assignees.length === 0) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'At least one assignee (user id) is required');
        }
        // Validate assignee IDs
        args.assignees.forEach((id) => (0, validation_1.validateId)(id, 'assignee ID'));
        return {
            taskId: args.id,
            assigneeIds: args.assignees,
        };
    },
    /**
     * Validate input for unassign operations
     */
    validateUnassignInput(args) {
        if (!args.id) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for unassign operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        if (!args.assignees || args.assignees.length === 0) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'At least one assignee (user id) is required to unassign');
        }
        // Validate assignee IDs
        args.assignees.forEach((id) => (0, validation_1.validateId)(id, 'assignee ID'));
        return {
            taskId: args.id,
            userIds: args.assignees,
        };
    },
    /**
     * Validate input for list assignees operation
     */
    validateListInput(args) {
        if (args.id === undefined) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for list-assignees operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        return {
            taskId: args.id,
        };
    },
};
//# sourceMappingURL=AssigneeValidationService.js.map