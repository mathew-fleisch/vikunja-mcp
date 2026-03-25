"use strict";
/**
 * Assignee operations for tasks
 * Refactored to use modular service architecture
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.assignUsers = assignUsers;
exports.unassignUsers = unassignUsers;
exports.listAssignees = listAssignees;
const types_1 = require("../../../types");
const AssigneeOperationsService_1 = require("./AssigneeOperationsService");
const AssigneeValidationService_1 = require("./AssigneeValidationService");
const AssigneeResponseFormatter_1 = require("./AssigneeResponseFormatter");
/**
 * Assign users to a task
 */
async function assignUsers(args) {
    try {
        const { taskId, assigneeIds } = AssigneeValidationService_1.AssigneeValidationService.validateAssignInput(args);
        // Perform the assignment operation
        await AssigneeOperationsService_1.AssigneeOperationsService.assignUsersToTask(taskId, assigneeIds);
        // Fetch updated task data
        const task = await AssigneeOperationsService_1.AssigneeOperationsService.fetchTaskWithAssignees(taskId);
        // Format and return response
        const response = AssigneeResponseFormatter_1.AssigneeResponseFormatter.formatAssignResponse(task);
        return AssigneeResponseFormatter_1.AssigneeResponseFormatter.formatMcpResponse(response);
    }
    catch (error) {
        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to assign users to task: ${error instanceof Error ? error.message : String(error)}`);
    }
}
/**
 * Unassign users from a task
 */
async function unassignUsers(args) {
    try {
        const { taskId, userIds } = AssigneeValidationService_1.AssigneeValidationService.validateUnassignInput(args);
        // Perform the unassignment operation
        await AssigneeOperationsService_1.AssigneeOperationsService.removeUsersFromTask(taskId, userIds);
        // Fetch updated task data
        const task = await AssigneeOperationsService_1.AssigneeOperationsService.fetchTaskWithAssignees(taskId);
        // Format and return response
        const response = AssigneeResponseFormatter_1.AssigneeResponseFormatter.formatUnassignResponse(task);
        return AssigneeResponseFormatter_1.AssigneeResponseFormatter.formatMcpResponse(response);
    }
    catch (error) {
        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to remove users from task: ${error instanceof Error ? error.message : String(error)}`);
    }
}
/**
 * List assignees of a task
 */
async function listAssignees(args) {
    try {
        const { taskId } = AssigneeValidationService_1.AssigneeValidationService.validateListInput(args);
        // Fetch task data
        const task = await AssigneeOperationsService_1.AssigneeOperationsService.fetchTaskWithAssignees(taskId);
        // Create minimal task representation with assignees
        const minimalTask = AssigneeOperationsService_1.AssigneeOperationsService.createMinimalTaskWithAssignees(task);
        const assigneeCount = AssigneeOperationsService_1.AssigneeOperationsService.extractAssignees(task).length;
        // Format and return response
        const response = AssigneeResponseFormatter_1.AssigneeResponseFormatter.formatListAssigneesResponse(minimalTask, assigneeCount);
        return AssigneeResponseFormatter_1.AssigneeResponseFormatter.formatMcpResponse(response);
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to list task assignees: ${error instanceof Error ? error.message : String(error)}`);
    }
}
//# sourceMappingURL=index.js.map