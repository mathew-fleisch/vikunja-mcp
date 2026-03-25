/**
 * Projects Tool Module - Main Orchestrator
 * Coordinates all project-related operations through specialized submodules
 */
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AuthManager } from '../../auth/AuthManager';
import type { VikunjaClientFactory } from '../../client/VikunjaClientFactory';
import { listProjects, getProject, createProject, updateProject, deleteProject, archiveProject, unarchiveProject, type ListProjectsArgs, type GetProjectArgs, type CreateProjectArgs, type UpdateProjectArgs, type DeleteProjectArgs, type ArchiveProjectArgs } from './crud';
import { getProjectChildren, getProjectTree, getProjectBreadcrumb, moveProject, type GetChildrenArgs, type GetTreeArgs, type GetBreadcrumbArgs, type MoveProjectArgs } from './hierarchy';
import { createProjectShare, listProjectShares, getProjectShare, deleteProjectShare, authProjectShare, type CreateShareArgs, type ListSharesArgs, type GetShareArgs, type DeleteShareArgs, type AuthShareArgs } from './sharing';
/**
 * Legacy single-tool interface for backward compatibility
 * Registers a single tool with all subcommands like the original implementation
 */
export declare function registerProjectsTool(server: McpServer, authManager: AuthManager, clientFactory?: VikunjaClientFactory): void;
/**
 * Registers separate project tools with the MCP server (new modular interface)
 * Use registerProjectsTool for backward compatibility
 */
export declare function registerProjectTools(server: McpServer, _authManager: AuthManager, _clientFactory: VikunjaClientFactory): void;
export type { ListProjectsArgs, GetProjectArgs, CreateProjectArgs, UpdateProjectArgs, DeleteProjectArgs, ArchiveProjectArgs, GetChildrenArgs, GetTreeArgs, GetBreadcrumbArgs, MoveProjectArgs, CreateShareArgs, ListSharesArgs, GetShareArgs, DeleteShareArgs, AuthShareArgs };
export { listProjects, getProject, createProject, updateProject, deleteProject, archiveProject, unarchiveProject, getProjectChildren, getProjectTree, getProjectBreadcrumb, moveProject, createProjectShare, listProjectShares, getProjectShare, deleteProjectShare, authProjectShare };
//# sourceMappingURL=index.d.ts.map