/**
 * Project CRUD Operations Module
 * Handles basic Create, Read, Update, Delete operations for projects
 */
export type McpResponse = {
    content: Array<{
        type: 'text';
        text: string;
    }>;
};
/**
 * Arguments for listing projects
 */
export interface ListProjectsArgs {
    page?: number;
    perPage?: number;
    search?: string;
    isArchived?: boolean;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Arguments for getting a project
 */
export interface GetProjectArgs {
    id: number;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Arguments for creating a project
 */
export interface CreateProjectArgs {
    title: string;
    description?: string;
    parentProjectId?: number;
    isArchived?: boolean;
    hexColor?: string;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Arguments for updating a project
 */
export interface UpdateProjectArgs {
    id: number;
    title?: string;
    description?: string;
    parentProjectId?: number;
    isArchived?: boolean;
    hexColor?: string;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Arguments for deleting a project
 */
export interface DeleteProjectArgs {
    id: number;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Arguments for archiving/unarchiving a project
 */
export interface ArchiveProjectArgs {
    id: number;
    verbosity?: string;
    useOptimizedFormat?: boolean;
    useAorp?: boolean;
}
/**
 * Lists projects with pagination and filtering
 */
export declare function listProjects(args: ListProjectsArgs): Promise<McpResponse>;
/**
 * Gets a single project by ID
 */
export declare function getProject(args: GetProjectArgs): Promise<McpResponse>;
/**
 * Creates a new project
 */
export declare function createProject(args: CreateProjectArgs): Promise<McpResponse>;
/**
 * Updates an existing project
 */
export declare function updateProject(args: UpdateProjectArgs): Promise<McpResponse>;
/**
 * Deletes a project
 */
export declare function deleteProject(args: DeleteProjectArgs): Promise<McpResponse>;
/**
 * Archives a project
 */
export declare function archiveProject(args: ArchiveProjectArgs): Promise<McpResponse>;
/**
 * Unarchives a project
 */
export declare function unarchiveProject(args: ArchiveProjectArgs): Promise<McpResponse>;
//# sourceMappingURL=crud.d.ts.map