/**
 * Comment response formatter service
 * Handles response formatting for comment operations
 */
import type { StandardTaskResponse } from '../../../types';
import type { TaskComment } from '../../../types/vikunja';
/**
 * Service for formatting comment operation responses
 */
export declare const commentResponseFormatter: {
    /**
     * Format successful comment creation response
     */
    formatCreateCommentResponse(comment: TaskComment): StandardTaskResponse;
    /**
     * Format successful comment list response
     */
    formatListCommentsResponse(comments: TaskComment[]): StandardTaskResponse;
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
//# sourceMappingURL=CommentResponseFormatter.d.ts.map