/**
 * Assignee validation service
 * Handles input validation for assignee operations
 */
export interface AssigneeOperationInput {
    id?: number;
    assignees?: number[];
}
/**
 * Service for validating assignee operation inputs
 */
export declare const AssigneeValidationService: {
    /**
     * Validate input for assign operations
     */
    validateAssignInput(args: AssigneeOperationInput): {
        taskId: number;
        assigneeIds: number[];
    };
    /**
     * Validate input for unassign operations
     */
    validateUnassignInput(args: AssigneeOperationInput): {
        taskId: number;
        userIds: number[];
    };
    /**
     * Validate input for list assignees operation
     */
    validateListInput(args: {
        id?: number;
    }): {
        taskId: number;
    };
};
//# sourceMappingURL=AssigneeValidationService.d.ts.map