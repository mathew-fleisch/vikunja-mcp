"use strict";
/**
 * Comment validation service
 * Handles input validation for comment operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentValidationService = void 0;
const types_1 = require("../../../types");
const validation_1 = require("../validation");
/**
 * Service for validating comment operation inputs
 */
exports.commentValidationService = {
    /**
     * Validate input for comment operations (create or list)
     */
    validateCommentInput(args) {
        if (!args.id) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for comment operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        // Build return object, only including defined properties to satisfy exactOptionalPropertyTypes
        const result = {
            taskId: args.id,
        };
        if (args.comment !== undefined) {
            result.commentText = args.comment;
        }
        return result;
    },
    /**
     * Validate input specifically for listing comments
     */
    validateListInput(args) {
        if (!args.id) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task id is required for list-comments operation');
        }
        (0, validation_1.validateId)(args.id, 'id');
        return {
            taskId: args.id,
        };
    },
    /**
     * Check if operation should create a comment or list comments
     */
    shouldCreateComment(commentText) {
        return commentText !== undefined && commentText.trim() !== '';
    }
};
//# sourceMappingURL=CommentValidationService.js.map