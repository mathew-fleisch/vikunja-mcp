/**
 * Assignee response formatter service
 * Handles response formatting for assignee operations
 */
import type { StandardTaskResponse, MinimalTask, TaskWithAssignees } from '../../../types';
/**
 * Service for formatting assignee operation responses
 */
export declare const AssigneeResponseFormatter: {
    /**
     * Format successful assign operation response
     */
    formatAssignResponse(task: TaskWithAssignees): StandardTaskResponse;
    /**
     * Format successful unassign operation response
     */
    formatUnassignResponse(task: TaskWithAssignees): StandardTaskResponse;
    /**
     * Format list assignees operation response
     */
    formatListAssigneesResponse(minimalTask: MinimalTask, assigneeCount: number): StandardTaskResponse;
    /**
     * Format MCP response wrapper
     */
    formatMcpResponse(response: StandardTaskResponse): {
        content: Array<{
            type: "text";
            text: string;
        }>;
    };
};
//# sourceMappingURL=AssigneeResponseFormatter.d.ts.map