"use strict";
/**
 * Project CRUD Operations Module
 * Handles basic Create, Read, Update, Delete operations for projects
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.listProjects = listProjects;
exports.getProject = getProject;
exports.createProject = createProject;
exports.updateProject = updateProject;
exports.deleteProject = deleteProject;
exports.archiveProject = archiveProject;
exports.unarchiveProject = unarchiveProject;
const types_1 = require("../../types");
const client_1 = require("../../client");
const error_handler_1 = require("../../utils/error-handler");
const validation_1 = require("./validation");
const response_formatter_1 = require("./response-formatter");
const response_factory_1 = require("../../utils/response-factory");
/**
 * Lists projects with pagination and filtering
 */
async function listProjects(args) {
    const { page = 1, perPage = 50, search, isArchived, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        const client = await (0, client_1.getClientFromContext)();
        // Build params object, only including defined properties to satisfy exactOptionalPropertyTypes
        const params = {
            page,
            per_page: perPage,
        };
        if (search !== undefined) {
            params.s = search;
        }
        if (isArchived !== undefined) {
            params.is_archived = isArchived;
        }
        const response = await client.projects.getProjects(params);
        const apiResponse = response;
        const responseArray = apiResponse.data || (Array.isArray(response) ? response : [response]);
        const total = apiResponse.total || responseArray.length;
        // Build options object, only including defined properties to satisfy exactOptionalPropertyTypes
        const options = {};
        if (verbosity !== undefined) {
            options.verbosity = verbosity;
        }
        if (useOptimizedFormat !== undefined) {
            options.useOptimizedFormat = useOptimizedFormat;
        }
        if (useAorp !== undefined) {
            options.useAorp = useAorp;
        }
        const result = (0, response_formatter_1.createProjectListResponse)(responseArray, page, Math.ceil(total / perPage), total, options);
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
        throw (0, error_handler_1.transformApiError)(error, 'Failed to list projects');
    }
}
/**
 * Gets a single project by ID
 */
async function getProject(args) {
    const { id, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        (0, validation_1.validateId)(id, 'project id');
        const client = await (0, client_1.getClientFromContext)();
        const project = await client.projects.getProject(id);
        const result = (0, response_formatter_1.createProjectResponse)('get_project', `Retrieved project: ${project.title}`, { project }, {}, verbosity, useOptimizedFormat, useAorp);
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
        throw (0, error_handler_1.handleStatusCodeError)(error, 'Failed to get project', id, `Project with ID ${id} not found`);
    }
}
/**
 * Creates a new project
 */
async function createProject(args) {
    const { title, description, parentProjectId, isArchived, hexColor, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        // Validate input data, filter out undefined values for exactOptionalPropertyTypes
        const validationData = {};
        if (title !== undefined) {
            validationData.title = title;
        }
        if (hexColor !== undefined) {
            validationData.hexColor = hexColor;
        }
        if (parentProjectId !== undefined) {
            validationData.parentProjectId = parentProjectId;
        }
        (0, validation_1.validateProjectData)(validationData);
        const client = await (0, client_1.getClientFromContext)();
        // Get all projects to validate hierarchy if parent is specified
        let allProjects = [];
        if (parentProjectId) {
            try {
                const allProjectsResponse = await client.projects.getProjects({ per_page: 1000 });
                const allProjectsApiData = allProjectsResponse;
                allProjects = allProjectsApiData.data || (Array.isArray(allProjectsResponse) ? allProjectsResponse : [allProjectsResponse]);
            }
            catch {
                // Continue with validation if we can't get all projects
            }
            (0, validation_1.validateProjectData)({ parentProjectId }, allProjects);
            // Check depth constraints
            if (allProjects.length > 0) {
                const depth = (0, validation_1.calculateProjectDepth)(parentProjectId, allProjects);
                if (depth >= 10) { // MAX_PROJECT_DEPTH
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Maximum allowed depth is 10 levels');
                }
            }
        }
        // Normalize hex color if provided
        let normalizedColor = hexColor;
        if (hexColor) {
            normalizedColor = hexColor.toLowerCase();
        }
        // Build projectData object, only including defined properties to satisfy exactOptionalPropertyTypes
        const projectData = {
            title: title.trim(),
        };
        if (description !== undefined) {
            projectData.description = description?.trim() || '';
        }
        if (isArchived !== undefined) {
            projectData.is_archived = isArchived;
        }
        if (parentProjectId !== undefined) {
            projectData.parent_project_id = parentProjectId;
        }
        if (normalizedColor !== undefined) {
            projectData.hex_color = normalizedColor;
        }
        const createdProject = await client.projects.createProject(projectData);
        const result = (0, response_formatter_1.createProjectResponse)('create_project', `Project "${createdProject.title}" created successfully`, { project: createdProject }, {}, verbosity, useOptimizedFormat, useAorp);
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
        throw (0, error_handler_1.transformApiError)(error, 'Failed to create project');
    }
}
/**
 * Updates an existing project
 */
async function updateProject(args) {
    const { id, title, description, parentProjectId, isArchived, hexColor, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        (0, validation_1.validateId)(id, 'project id');
        // Check if at least one field to update is provided
        const hasUpdateFields = (title !== undefined ||
            description !== undefined ||
            parentProjectId !== undefined ||
            isArchived !== undefined ||
            hexColor !== undefined);
        if (!hasUpdateFields) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'No fields to update provided');
        }
        // Validate hex color early if provided
        if (hexColor !== undefined) {
            (0, validation_1.validateHexColor)(hexColor);
        }
        const client = await (0, client_1.getClientFromContext)();
        // Get current project
        const currentProject = await client.projects.getProject(id);
        // Get all projects for hierarchy validation
        let allProjects = [];
        if (parentProjectId !== undefined || (currentProject && currentProject.parent_project_id)) {
            try {
                const allProjectsResponse = await client.projects.getProjects({ per_page: 1000 });
                const allProjectsApiData = allProjectsResponse;
                allProjects = allProjectsApiData.data || (Array.isArray(allProjectsResponse) ? allProjectsResponse : [allProjectsResponse]);
            }
            catch {
                // Continue if we can't get all projects
            }
        }
        // Validate update data, filter out undefined values for exactOptionalPropertyTypes
        const validationUpdateData = {};
        if (title !== undefined) {
            validationUpdateData.title = title;
        }
        if (hexColor !== undefined) {
            validationUpdateData.hexColor = hexColor;
        }
        const resolvedParentProjectId = parentProjectId ?? (currentProject && typeof currentProject.parent_project_id === 'number' ? currentProject.parent_project_id : undefined);
        if (resolvedParentProjectId !== undefined) {
            validationUpdateData.parentProjectId = resolvedParentProjectId;
        }
        (0, validation_1.validateProjectData)(validationUpdateData, allProjects);
        // Check depth constraints if parentProjectId is being updated
        if (parentProjectId !== undefined && allProjects.length > 0) {
            const depth = (0, validation_1.calculateProjectDepth)(parentProjectId, allProjects);
            if (depth >= 10) { // MAX_PROJECT_DEPTH
                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Maximum allowed depth is 10 levels');
            }
        }
        // Prepare update data
        const updateData = {};
        if (title !== undefined) {
            updateData.title = title.trim();
        }
        if (description !== undefined) {
            updateData.description = description.trim();
        }
        if (parentProjectId !== undefined) {
            updateData.parent_project_id = parentProjectId;
        }
        if (isArchived !== undefined) {
            updateData.is_archived = isArchived;
        }
        if (hexColor !== undefined) {
            updateData.hex_color = hexColor.toLowerCase();
        }
        const updatedProject = await client.projects.updateProject(id, updateData);
        const result = (0, response_formatter_1.createProjectResponse)('update_project', `Project "${updatedProject.title}" updated successfully`, { project: updatedProject }, {}, verbosity, useOptimizedFormat, useAorp);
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
        throw (0, error_handler_1.handleStatusCodeError)(error, 'Failed to update project', id, `Project with ID ${id} not found`);
    }
}
/**
 * Deletes a project
 */
async function deleteProject(args) {
    const { id, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        (0, validation_1.validateId)(id, 'project id');
        const client = await (0, client_1.getClientFromContext)();
        // Get project details before deletion
        const project = await client.projects.getProject(id);
        await client.projects.deleteProject(id);
        const result = (0, response_formatter_1.createProjectResponse)('delete_project', `Deleted project: ${project.title}`, { deleted: true, projectId: id, projectTitle: project.title }, {}, verbosity, useOptimizedFormat, useAorp);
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
        throw (0, error_handler_1.handleStatusCodeError)(error, 'Failed to delete project', id, `Project with ID ${id} not found`);
    }
}
/**
 * Archives a project
 */
async function archiveProject(args) {
    const { id, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        (0, validation_1.validateId)(id, 'project id');
        const client = await (0, client_1.getClientFromContext)();
        // Get current project first
        const currentProject = await client.projects.getProject(id);
        // Check if project is already archived
        if (currentProject.is_archived) {
            const result = (0, response_formatter_1.createProjectResponse)('archive_project', `Project "${currentProject.title}" is already archived`, { project: currentProject }, {}, verbosity, useOptimizedFormat, useAorp);
            return {
                content: [
                    {
                        type: 'text',
                        text: (0, response_factory_1.formatAorpAsMarkdown)(result.response),
                    }
                ]
            };
        }
        // Archive the project
        const project = await client.projects.updateProject(id, {
            title: currentProject.title,
            is_archived: true
        });
        const result = (0, response_formatter_1.createProjectResponse)('archive_project', `Project "${project.title}" archived successfully`, { project }, {}, verbosity, useOptimizedFormat, useAorp);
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
        throw (0, error_handler_1.handleStatusCodeError)(error, 'Failed to archive project', id, `Project with ID ${id} not found`);
    }
}
/**
 * Unarchives a project
 */
async function unarchiveProject(args) {
    const { id, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        (0, validation_1.validateId)(id, 'project id');
        const client = await (0, client_1.getClientFromContext)();
        // Get current project first
        const currentProject = await client.projects.getProject(id);
        // Check if project is already active (not archived)
        if (!currentProject.is_archived) {
            const result = (0, response_formatter_1.createProjectResponse)('unarchive_project', `Project "${currentProject.title}" is already active (not archived)`, { project: currentProject }, {}, verbosity, useOptimizedFormat, useAorp);
            return {
                content: [
                    {
                        type: 'text',
                        text: (0, response_factory_1.formatAorpAsMarkdown)(result.response),
                    }
                ]
            };
        }
        // Unarchive the project
        const project = await client.projects.updateProject(id, {
            title: currentProject.title,
            is_archived: false
        });
        const result = (0, response_formatter_1.createProjectResponse)('unarchive_project', `Project "${project.title}" unarchived successfully`, { project }, {}, verbosity, useOptimizedFormat, useAorp);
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
        throw (0, error_handler_1.handleStatusCodeError)(error, 'Failed to unarchive project', id, `Project with ID ${id} not found`);
    }
}
//# sourceMappingURL=crud.js.map