/**
 * Comment validation service
 * Handles input validation for comment operations
 */
export interface CommentOperationInput {
    id?: number;
    comment?: string;
}
/**
 * Service for validating comment operation inputs
 */
export declare const commentValidationService: {
    /**
     * Validate input for comment operations (create or list)
     */
    validateCommentInput(args: CommentOperationInput): {
        taskId: number;
        commentText?: string;
    };
    /**
     * Validate input specifically for listing comments
     */
    validateListInput(args: {
        id?: number;
    }): {
        taskId: number;
    };
    /**
     * Check if operation should create a comment or list comments
     */
    shouldCreateComment(commentText?: string): boolean;
};
//# sourceMappingURL=CommentValidationService.d.ts.map