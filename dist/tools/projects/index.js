"use strict";
/**
 * Projects Tool Module - Main Orchestrator
 * Coordinates all project-related operations through specialized submodules
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.authProjectShare = exports.deleteProjectShare = exports.getProjectShare = exports.listProjectShares = exports.createProjectShare = exports.moveProject = exports.getProjectBreadcrumb = exports.getProjectTree = exports.getProjectChildren = exports.unarchiveProject = exports.archiveProject = exports.deleteProject = exports.updateProject = exports.createProject = exports.getProject = exports.listProjects = void 0;
exports.registerProjectsTool = registerProjectsTool;
exports.registerProjectTools = registerProjectTools;
const zod_1 = require("zod");
const types_1 = require("../../types");
const error_handler_1 = require("../../utils/error-handler");
const validation_1 = require("./validation");
// Import all submodule operations
const crud_1 = require("./crud");
Object.defineProperty(exports, "listProjects", { enumerable: true, get: function () { return crud_1.listProjects; } });
Object.defineProperty(exports, "getProject", { enumerable: true, get: function () { return crud_1.getProject; } });
Object.defineProperty(exports, "createProject", { enumerable: true, get: function () { return crud_1.createProject; } });
Object.defineProperty(exports, "updateProject", { enumerable: true, get: function () { return crud_1.updateProject; } });
Object.defineProperty(exports, "deleteProject", { enumerable: true, get: function () { return crud_1.deleteProject; } });
Object.defineProperty(exports, "archiveProject", { enumerable: true, get: function () { return crud_1.archiveProject; } });
Object.defineProperty(exports, "unarchiveProject", { enumerable: true, get: function () { return crud_1.unarchiveProject; } });
const hierarchy_1 = require("./hierarchy");
Object.defineProperty(exports, "getProjectChildren", { enumerable: true, get: function () { return hierarchy_1.getProjectChildren; } });
Object.defineProperty(exports, "getProjectTree", { enumerable: true, get: function () { return hierarchy_1.getProjectTree; } });
Object.defineProperty(exports, "getProjectBreadcrumb", { enumerable: true, get: function () { return hierarchy_1.getProjectBreadcrumb; } });
Object.defineProperty(exports, "moveProject", { enumerable: true, get: function () { return hierarchy_1.moveProject; } });
const sharing_1 = require("./sharing");
Object.defineProperty(exports, "createProjectShare", { enumerable: true, get: function () { return sharing_1.createProjectShare; } });
Object.defineProperty(exports, "listProjectShares", { enumerable: true, get: function () { return sharing_1.listProjectShares; } });
Object.defineProperty(exports, "getProjectShare", { enumerable: true, get: function () { return sharing_1.getProjectShare; } });
Object.defineProperty(exports, "deleteProjectShare", { enumerable: true, get: function () { return sharing_1.deleteProjectShare; } });
Object.defineProperty(exports, "authProjectShare", { enumerable: true, get: function () { return sharing_1.authProjectShare; } });
/**
 * Legacy single-tool interface for backward compatibility
 * Registers a single tool with all subcommands like the original implementation
 */
function registerProjectsTool(server, authManager, clientFactory) {
    server.tool('vikunja_projects', 'Manage projects with full CRUD operations, hierarchy management, and sharing capabilities', {
        subcommand: zod_1.z.enum(['list', 'get', 'create', 'update', 'delete', 'archive', 'unarchive',
            'get-children', 'get-tree', 'get-breadcrumb', 'move',
            'create-share', 'list-shares', 'get-share', 'delete-share', 'auth-share'
        ]),
        // CRUD arguments
        id: zod_1.z.number().positive().optional(),
        title: zod_1.z.string().optional(),
        description: zod_1.z.string().optional(),
        parentProjectId: zod_1.z.number().positive().optional(),
        isArchived: zod_1.z.boolean().optional(),
        hexColor: zod_1.z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        page: zod_1.z.number().min(1).optional(),
        perPage: zod_1.z.number().min(1).max(100).optional(),
        search: zod_1.z.string().optional(),
        // Hierarchy arguments
        maxDepth: zod_1.z.number().min(1).max(20).optional(),
        includeArchived: zod_1.z.boolean().optional(),
        // Sharing arguments
        projectId: zod_1.z.number().positive().optional(),
        shareId: zod_1.z.string().optional(),
        shareHash: zod_1.z.string().optional(),
        right: zod_1.z.enum(['read', 'write', 'admin']).optional(),
        name: zod_1.z.string().optional(),
        password: zod_1.z.string().optional(),
        shares: zod_1.z.number().min(1).optional(),
        // Session ID for AORP response tracking
        sessionId: zod_1.z.string().optional(),
    }, async (args, context) => {
        // Check authentication with enhanced error message
        if (!authManager.isAuthenticated()) {
            throw (0, error_handler_1.createAuthRequiredError)('access project management features');
        }
        // Set the client factory for this request if provided
        if (clientFactory) {
            const { setGlobalClientFactory } = await import('../../client.js');
            await setGlobalClientFactory(clientFactory);
        }
        try {
            const result = await (async () => {
                switch (args.subcommand) {
                    // CRUD operations
                    case 'list':
                        return await (0, crud_1.listProjects)(args);
                    case 'get':
                        if (args.id === undefined || args.id === null) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required');
                        }
                        (0, validation_1.validateId)(args.id, 'id');
                        return await (0, crud_1.getProject)(args);
                    case 'create':
                        if (!args.title) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project title is required for create operation');
                        }
                        return await (0, crud_1.createProject)(args);
                    case 'update':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for update operation');
                        }
                        return await (0, crud_1.updateProject)(args);
                    case 'delete':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for delete operation');
                        }
                        return await (0, crud_1.deleteProject)(args);
                    case 'archive':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for archive operation');
                        }
                        return await (0, crud_1.archiveProject)(args);
                    case 'unarchive':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for unarchive operation');
                        }
                        return await (0, crud_1.unarchiveProject)(args);
                    // Hierarchy operations
                    case 'get-children':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for get-children operation');
                        }
                        return await (0, hierarchy_1.getProjectChildren)(args, context);
                    case 'get-tree':
                        return await (0, hierarchy_1.getProjectTree)(args, context);
                    case 'get-breadcrumb':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for get-breadcrumb operation');
                        }
                        return await (0, hierarchy_1.getProjectBreadcrumb)(args, context);
                    case 'move':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for move operation');
                        }
                        (0, validation_1.validateId)(args.id, 'id');
                        return await (0, hierarchy_1.moveProject)(args, context);
                    // Sharing operations
                    case 'create-share':
                        if (!args.projectId) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required');
                        }
                        if (!args.right) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share right is required');
                        }
                        return await (0, sharing_1.createProjectShare)(args);
                    case 'list-shares':
                        if (!args.projectId) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required');
                        }
                        return await (0, sharing_1.listProjectShares)(args);
                    case 'get-share':
                        if (args.shareId === undefined || args.shareId === null) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share ID is required');
                        }
                        if (args.shareId.trim() === '') {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share ID must be a non-empty string');
                        }
                        return await (0, sharing_1.getProjectShare)(args);
                    case 'delete-share':
                        if (args.shareId === undefined || args.shareId === null) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share ID is required');
                        }
                        if (args.shareId.trim() === '') {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share ID must be a non-empty string');
                        }
                        return await (0, sharing_1.deleteProjectShare)(args);
                    case 'auth-share': {
                        if (!args.shareHash) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share hash is required');
                        }
                        const authShareArgs = {
                            shareHash: args.shareHash
                        };
                        if (args.projectId !== undefined)
                            authShareArgs.projectId = args.projectId;
                        if (args.password !== undefined)
                            authShareArgs.password = args.password;
                        return await (0, sharing_1.authProjectShare)(authShareArgs);
                    }
                    default:
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Unknown subcommand: ${String(args.subcommand)}`);
                }
            })();
            return result;
        }
        catch (error) {
            throw (0, error_handler_1.wrapToolError)(error, 'vikunja_projects', args.subcommand, args.id);
        }
    });
}
/**
 * Registers separate project tools with the MCP server (new modular interface)
 * Use registerProjectsTool for backward compatibility
 */
function registerProjectTools(server, _authManager, _clientFactory) {
    // CRUD Operations
    server.tool('vikunja_projects_crud', 'Project CRUD operations (list, get, create, update, delete, archive, unarchive)', {
        subcommand: zod_1.z.enum(['list', 'get', 'create', 'update', 'delete', 'archive', 'unarchive']),
        id: zod_1.z.number().optional(),
        title: zod_1.z.string().optional(),
        description: zod_1.z.string().optional(),
        parentProjectId: zod_1.z.number().optional(),
        isArchived: zod_1.z.boolean().optional(),
        hexColor: zod_1.z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        page: zod_1.z.number().min(1).optional(),
        perPage: zod_1.z.number().min(1).max(100).optional(),
        search: zod_1.z.string().optional(),
        verbosity: zod_1.z.enum(['minimal', 'standard', 'detailed']).optional(),
        useOptimizedFormat: zod_1.z.boolean().optional(),
        useAorp: zod_1.z.boolean().optional(),
    }, async (args, _context) => {
        try {
            const result = await (async () => {
                switch (args.subcommand) {
                    case 'list':
                        return await (0, crud_1.listProjects)(args);
                    case 'get':
                        if (args.id === undefined || args.id === null) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required');
                        }
                        (0, validation_1.validateId)(args.id, 'id');
                        return await (0, crud_1.getProject)(args);
                    case 'create':
                        if (!args.title) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project title is required for create operation');
                        }
                        return await (0, crud_1.createProject)(args);
                    case 'update':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for update operation');
                        }
                        return await (0, crud_1.updateProject)(args);
                    case 'delete':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for delete operation');
                        }
                        return await (0, crud_1.deleteProject)(args);
                    case 'archive':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for archive operation');
                        }
                        return await (0, crud_1.archiveProject)(args);
                    case 'unarchive':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for unarchive operation');
                        }
                        return await (0, crud_1.unarchiveProject)(args);
                    default:
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Unknown CRUD subcommand: ${String(args.subcommand)}`);
                }
            })();
            return result;
        }
        catch (error) {
            throw (0, error_handler_1.wrapToolError)(error, 'vikunja_projects_crud', args.subcommand, args.id);
        }
    });
    // Hierarchy Operations
    server.tool('vikunja_projects_hierarchy', 'Project hierarchy operations (children, tree, breadcrumb, move)', {
        subcommand: zod_1.z.enum(['children', 'tree', 'breadcrumb', 'move']),
        id: zod_1.z.number().optional(),
        maxDepth: zod_1.z.number().min(1).max(20).optional(),
        includeArchived: zod_1.z.boolean().optional(),
        parentProjectId: zod_1.z.number().optional(),
        verbosity: zod_1.z.enum(['minimal', 'standard', 'detailed']).optional(),
        useOptimizedFormat: zod_1.z.boolean().optional(),
        useAorp: zod_1.z.boolean().optional(),
    }, async (args, context) => {
        try {
            const result = await (async () => {
                switch (args.subcommand) {
                    case 'children':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for children operation');
                        }
                        return await (0, hierarchy_1.getProjectChildren)(args, context);
                    case 'tree':
                        return await (0, hierarchy_1.getProjectTree)(args, context);
                    case 'breadcrumb':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for breadcrumb operation');
                        }
                        return await (0, hierarchy_1.getProjectBreadcrumb)(args, context);
                    case 'move':
                        if (!args.id) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for move operation');
                        }
                        return await (0, hierarchy_1.moveProject)(args, context);
                    default:
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Unknown hierarchy subcommand: ${String(args.subcommand)}`);
                }
            })();
            return result;
        }
        catch (error) {
            throw (0, error_handler_1.wrapToolError)(error, 'vikunja_projects_hierarchy', args.subcommand, args.id);
        }
    });
    // Link Sharing Operations
    server.tool('vikunja_projects_sharing', 'Project sharing operations (create_share, list_shares, get_share, delete_share, auth_share)', {
        subcommand: zod_1.z.enum(['create_share', 'list_shares', 'get_share', 'delete_share', 'auth_share']),
        projectId: zod_1.z.number().optional(),
        shareId: zod_1.z.string().optional(),
        shareHash: zod_1.z.string().optional(),
        right: zod_1.z.enum(['read', 'write', 'admin']).optional(),
        name: zod_1.z.string().optional(),
        password: zod_1.z.string().optional(),
        shares: zod_1.z.number().min(1).optional(),
        page: zod_1.z.number().min(1).optional(),
        perPage: zod_1.z.number().min(1).max(100).optional(),
        verbosity: zod_1.z.enum(['minimal', 'standard', 'detailed']).optional(),
        useOptimizedFormat: zod_1.z.boolean().optional(),
        useAorp: zod_1.z.boolean().optional(),
    }, async (args, _context) => {
        try {
            const result = await (async () => {
                switch (args.subcommand) {
                    case 'create_share':
                        if (!args.projectId) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for create_share operation');
                        }
                        if (!args.right) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share right is required for create_share operation');
                        }
                        return await (0, sharing_1.createProjectShare)(args);
                    case 'list_shares':
                        if (!args.projectId) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required for list_shares operation');
                        }
                        return await (0, sharing_1.listProjectShares)(args);
                    case 'get_share':
                        if (!args.shareId) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share ID is required for get_share operation');
                        }
                        return await (0, sharing_1.getProjectShare)(args);
                    case 'delete_share':
                        if (!args.shareId) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share ID is required for delete_share operation');
                        }
                        return await (0, sharing_1.deleteProjectShare)(args);
                    case 'auth_share': {
                        if (!args.shareHash) {
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share hash is required for auth_share operation');
                        }
                        const authShareArgs = {
                            shareHash: args.shareHash
                        };
                        if (args.projectId !== undefined)
                            authShareArgs.projectId = args.projectId;
                        if (args.password !== undefined)
                            authShareArgs.password = args.password;
                        return await (0, sharing_1.authProjectShare)(authShareArgs);
                    }
                    default:
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Unknown sharing subcommand: ${String(args.subcommand)}`);
                }
            })();
            return result;
        }
        catch (error) {
            throw (0, error_handler_1.wrapToolError)(error, 'vikunja_projects_sharing', args.subcommand, args.projectId || args.shareId);
        }
    });
}
//# sourceMappingURL=index.js.map