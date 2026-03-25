/**
 * Project Link Sharing Module
 * Handles link sharing operations for projects
 */
type McpResponse = {
    content: Array<{
        type: 'text';
        text: string;
    }>;
};
/**
 * Arguments for creating a project share
 */
export interface CreateShareArgs {
    projectId: number;
    right: 'read' | 'write' | 'admin' | 0 | 1 | 2;
    label?: string;
    password?: string;
    passwordEnabled?: boolean;
    expires?: string;
    shares?: number;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Arguments for listing project shares
 */
export interface ListSharesArgs {
    projectId: number;
    page?: number;
    perPage?: number;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Arguments for getting a project share
 */
export interface GetShareArgs {
    shareId: string;
    projectId: number;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Arguments for deleting a project share
 */
export interface DeleteShareArgs {
    shareId: string;
    projectId: number;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Arguments for authenticating a project share
 */
export interface AuthShareArgs {
    shareHash: string;
    projectId?: number;
    password?: string;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Creates a new link share for a project
 */
export declare function createProjectShare(args: CreateShareArgs): Promise<McpResponse>;
/**
 * Lists all link shares for a project
 */
export declare function listProjectShares(args: ListSharesArgs): Promise<McpResponse>;
/**
 * Gets a specific link share by ID
 */
export declare function getProjectShare(args: GetShareArgs): Promise<McpResponse>;
/**
 * Deletes a link share
 */
export declare function deleteProjectShare(args: DeleteShareArgs): Promise<McpResponse>;
/**
 * Authenticates access to a shared project
 */
export declare function authProjectShare(args: AuthShareArgs): Promise<McpResponse>;
export {};
//# sourceMappingURL=sharing.d.ts.map