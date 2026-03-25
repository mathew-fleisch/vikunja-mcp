/**
 * Project Hierarchy Operations Module
 * Handles complex hierarchical operations like tree building, breadcrumbs, and moves
 */
type McpResponse = {
    content: Array<{
        type: 'text';
        text: string;
    }>;
};
/**
 * Arguments for getting project children
 */
export interface GetChildrenArgs {
    id: number;
    includeArchived?: boolean;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Arguments for getting project tree
 */
export interface GetTreeArgs {
    id?: number;
    maxDepth?: number;
    includeArchived?: boolean;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Arguments for getting project breadcrumb
 */
export interface GetBreadcrumbArgs {
    id: number;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Arguments for moving a project
 */
export interface MoveProjectArgs {
    id: number;
    parentProjectId?: number;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Gets direct children of a project
 */
export declare function getProjectChildren(args: GetChildrenArgs, _context: unknown): Promise<McpResponse>;
/**
 * Builds a complete project tree
 */
export declare function getProjectTree(args: GetTreeArgs, _context: unknown): Promise<McpResponse>;
/**
 * Gets breadcrumb path from root to specified project
 */
export declare function getProjectBreadcrumb(args: GetBreadcrumbArgs, _context: unknown): Promise<McpResponse>;
/**
 * Moves a project to a new parent
 */
export declare function moveProject(args: MoveProjectArgs, _context: unknown): Promise<McpResponse>;
export {};
//# sourceMappingURL=hierarchy.d.ts.map