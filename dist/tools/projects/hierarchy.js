"use strict";
/**
 * Project Hierarchy Operations Module
 * Handles complex hierarchical operations like tree building, breadcrumbs, and moves
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProjectChildren = getProjectChildren;
exports.getProjectTree = getProjectTree;
exports.getProjectBreadcrumb = getProjectBreadcrumb;
exports.moveProject = moveProject;
const types_1 = require("../../types");
const client_1 = require("../../client");
const error_handler_1 = require("../../utils/error-handler");
const validation_1 = require("./validation");
const response_formatter_1 = require("./response-formatter");
const response_factory_1 = require("../../utils/response-factory");
/**
 * Gets direct children of a project
 */
async function getProjectChildren(args, _context) {
    const { id, includeArchived = false, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        (0, validation_1.validateId)(id, 'project id');
        const client = await (0, client_1.getClientFromContext)();
        // Verify the project exists
        await client.projects.getProject(id);
        // Get all projects and filter for children
        const allProjects = await client.projects.getProjects({ per_page: 1000 });
        let children = allProjects.filter((p) => p.parent_project_id === id);
        if (!includeArchived) {
            children = children.filter((p) => !p.is_archived);
        }
        const childWord = children.length === 1 ? 'child project' : 'child projects';
        const response = (0, response_formatter_1.createProjectResponse)('get-project-children', `Found ${children.length} ${childWord} for project ID ${id}`, { children }, { parentId: id, count: children.length }, verbosity, useOptimizedFormat, useAorp);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(response.response),
                }
            ]
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        throw (0, error_handler_1.transformApiError)(error, 'Failed to get project children');
    }
}
/**
 * Builds a complete project tree
 */
async function getProjectTree(args, _context) {
    const { id, maxDepth = 10, includeArchived = false, verbosity, useOptimizedFormat, useAorp } = args;
    // Validate that project ID is provided for tree operations
    if (!id) {
        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'id must be a positive integer');
    }
    try {
        const client = await (0, client_1.getClientFromContext)();
        // Get all projects
        const allProjects = await client.projects.getProjects({ per_page: 1000 });
        const rootProjects = allProjects.filter((p) => !p.parent_project_id);
        // If specific ID is provided, find that project and its subtree
        let rootNode;
        let treeData;
        let totalNodes = 0;
        let actualDepth = 0;
        if (id) {
            (0, validation_1.validateId)(id, 'project id');
            const rootProject = allProjects.find((p) => p.id === id);
            if (!rootProject) {
                throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Project with ID ${id} not found`);
            }
            rootNode = buildProjectTree(rootProject, allProjects, 0, maxDepth, includeArchived);
            if (rootNode) {
                treeData = [rootNode];
                totalNodes = countTreeNodes(rootNode);
                actualDepth = getTreeDepth(rootNode);
            }
            else {
                treeData = [];
                totalNodes = 0;
                actualDepth = 0;
            }
        }
        else {
            // Build forest of all root projects
            treeData = rootProjects
                .map((project) => buildProjectTree(project, allProjects, 0, maxDepth, includeArchived))
                .filter(Boolean);
            totalNodes = treeData.reduce((sum, node) => sum + countTreeNodes(node), 0);
            actualDepth = treeData.reduce((max, node) => Math.max(max, getTreeDepth(node)), 0);
        }
        // Build options object, only including defined properties to satisfy exactOptionalPropertyTypes
        const options1 = {};
        if (verbosity !== undefined) {
            options1.verbosity = verbosity;
        }
        if (useOptimizedFormat !== undefined) {
            options1.useOptimizedFormat = useOptimizedFormat;
        }
        if (useAorp !== undefined) {
            options1.useAorp = useAorp;
        }
        const result = (0, response_formatter_1.createProjectTreeResponse)(treeData, actualDepth, totalNodes, options1);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(result.response),
                }
            ]
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        throw (0, error_handler_1.transformApiError)(error, 'Failed to get project tree');
    }
}
/**
 * Gets breadcrumb path from root to specified project
 */
async function getProjectBreadcrumb(args, _context) {
    const { id, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        (0, validation_1.validateId)(id, 'project id');
        const client = await (0, client_1.getClientFromContext)();
        // Get all projects for navigation
        const allProjects = await client.projects.getProjects({ per_page: 1000 });
        const targetProject = allProjects.find((p) => p.id === id);
        if (!targetProject) {
            throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Project with ID ${id} not found`);
        }
        const breadcrumb = buildBreadcrumb(id, allProjects);
        // Build options object, only including defined properties to satisfy exactOptionalPropertyTypes
        const options2 = {};
        if (verbosity !== undefined) {
            options2.verbosity = verbosity;
        }
        if (useOptimizedFormat !== undefined) {
            options2.useOptimizedFormat = useOptimizedFormat;
        }
        if (useAorp !== undefined) {
            options2.useAorp = useAorp;
        }
        const result = (0, response_formatter_1.createBreadcrumbResponse)(breadcrumb, options2);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(result.response),
                }
            ]
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        throw (0, error_handler_1.transformApiError)(error, 'Failed to get project breadcrumb');
    }
}
/**
 * Moves a project to a new parent
 */
async function moveProject(args, _context) {
    const { id, parentProjectId, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        (0, validation_1.validateId)(id, 'project id');
        const client = await (0, client_1.getClientFromContext)();
        // Get current project
        const currentProject = await client.projects.getProject(id);
        // Check if project exists
        if (!currentProject) {
            throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Project with ID ${id} not found`);
        }
        // Get all projects for validation
        const allProjects = await client.projects.getProjects({ per_page: 1000 });
        // Validate move constraints
        (0, validation_1.validateMoveConstraints)(id, parentProjectId, allProjects);
        // Validate parent project ID if provided
        if (parentProjectId !== undefined) {
            (0, validation_1.validateId)(parentProjectId, 'parentProjectId');
        }
        // If parent is specified, validate it exists
        if (parentProjectId) {
            const parentProject = allProjects.find((p) => p.id === parentProjectId);
            if (!parentProject) {
                throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Parent project with ID ${parentProjectId} not found`);
            }
        }
        // Perform the move
        const updateData = {};
        if (parentProjectId !== undefined) {
            updateData.parent_project_id = parentProjectId;
        }
        const updatedProject = await client.projects.updateProject(id, updateData);
        const parentInfo = parentProjectId
            ? ` to parent project ${parentProjectId}`
            : ' to root level';
        const result = (0, response_formatter_1.createProjectResponse)('move_project', `Moved project "${updatedProject.title}"${parentInfo}`, { project: updatedProject }, {
            oldParentProjectId: currentProject.parent_project_id,
            newParentProjectId: parentProjectId,
            movedProjectId: id
        }, verbosity, useOptimizedFormat, useAorp);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(result.response),
                }
            ]
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        throw (0, error_handler_1.handleStatusCodeError)(error, 'move project', id, `Project with ID ${id} not found`);
    }
}
/**
 * Builds a project tree recursively
 */
function buildProjectTree(project, allProjects, currentDepth, maxDepth, includeArchived = false) {
    if (currentDepth >= maxDepth) {
        return null;
    }
    const children = allProjects
        .filter((p) => p.parent_project_id === project.id)
        .filter((p) => includeArchived || !p.is_archived)
        .map((child) => buildProjectTree(child, allProjects, currentDepth + 1, maxDepth, includeArchived))
        .filter(Boolean);
    return {
        ...project,
        children,
        depth: currentDepth,
    };
}
/**
 * Counts total nodes in a tree
 */
function countTreeNodes(node) {
    return 1 + node.children.reduce((sum, child) => sum + countTreeNodes(child), 0);
}
/**
 * Gets the maximum depth of a tree
 */
function getTreeDepth(node) {
    if (node.children.length === 0) {
        return node.depth;
    }
    return Math.max(...node.children.map(child => getTreeDepth(child)));
}
/**
 * Builds breadcrumb path from root to target project
 */
function buildBreadcrumb(targetId, allProjects) {
    const breadcrumb = [];
    const visited = new Set();
    let currentId = targetId;
    while (currentId !== undefined) {
        if (visited.has(currentId)) {
            throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, 'Circular reference detected in project hierarchy while building breadcrumb');
        }
        const project = allProjects.find((p) => p.id === currentId);
        if (!project) {
            break;
        }
        visited.add(currentId);
        breadcrumb.unshift(project);
        currentId = project.parent_project_id;
    }
    return breadcrumb;
}
//# sourceMappingURL=hierarchy.js.map