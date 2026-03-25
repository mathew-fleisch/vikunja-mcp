"use strict";
/**
 * Templates Tool
 * Handles project template operations for Vikunja
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTemplatesTool = registerTemplatesTool;
const zod_1 = require("zod");
const types_1 = require("../types");
const client_1 = require("../client");
const storage_1 = require("../storage");
const logger_1 = require("../utils/logger");
const response_factory_1 = require("../utils/response-factory");
/**
 * Get session-scoped storage instance
 */
async function getSessionStorage(authManager) {
    const session = authManager.getSession();
    const sessionId = session.apiToken ? `${session.apiUrl}:${session.apiToken.substring(0, 8)}` : 'anonymous';
    return storage_1.storageManager.getStorage(sessionId, session.userId, session.apiUrl);
}
function registerTemplatesTool(server, authManager, _clientFactory) {
    server.tool('vikunja_templates', 'Manage task templates for creating consistent tasks and project structures', {
        subcommand: zod_1.z.enum(['create', 'list', 'get', 'update', 'delete', 'instantiate']),
        // Template fields
        id: zod_1.z.string().optional(),
        projectId: zod_1.z.number().optional(),
        name: zod_1.z.string().optional(),
        description: zod_1.z.string().optional(),
        tags: zod_1.z.array(zod_1.z.string()).optional(),
        // Instantiation fields
        projectName: zod_1.z.string().optional(),
        parentProjectId: zod_1.z.number().optional(),
        variables: zod_1.z.record(zod_1.z.string()).optional(),
    }, async (args) => {
        try {
            // Check authentication
            if (!authManager.isAuthenticated()) {
                throw new types_1.MCPError(types_1.ErrorCode.AUTH_REQUIRED, 'Authentication required. Please use vikunja_auth.connect first.');
            }
            const client = await (0, client_1.getClientFromContext)();
            const storage = await getSessionStorage(authManager);
            switch (args.subcommand) {
                case 'create': {
                    if (!args.projectId || !args.name) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'projectId and name are required for creating a template');
                    }
                    try {
                        // Get the source project
                        const project = await client.projects.getProject(args.projectId);
                        // Get all tasks in the project
                        const tasks = await client.tasks.getProjectTasks(args.projectId);
                        // Validate hex color if present
                        if (project.hex_color && !/^#[0-9A-Fa-f]{6}$/.test(project.hex_color)) {
                            logger_1.logger.warn('Invalid hex color in source project, skipping', {
                                projectId: args.projectId,
                                color: project.hex_color,
                            });
                        }
                        // Create template data
                        const templateId = `template_${Date.now()}`;
                        const templateData = {
                            id: templateId,
                            name: args.name,
                            ...(args.description && { description: args.description }),
                            created: new Date().toISOString(),
                            tags: args.tags || [],
                            projectData: {
                                title: project.title,
                                ...(project.description && { description: project.description }),
                                ...(project.hex_color &&
                                    /^#[0-9A-Fa-f]{6}$/.test(project.hex_color) && {
                                    hex_color: project.hex_color,
                                }),
                            },
                            tasks: tasks.map((task) => ({
                                title: task.title,
                                ...(task.description && { description: task.description }),
                                ...(task.labels &&
                                    task.labels.length > 0 && {
                                    labels: task.labels
                                        .map((l) => l.id)
                                        .filter((id) => id !== undefined),
                                }),
                                ...(task.due_date && { due_date: task.due_date }),
                                ...(task.priority !== undefined && { priority: task.priority }),
                                ...(task.position !== undefined && { position: task.position }),
                            })),
                            variables: {},
                        };
                        // Save template as a saved filter
                        await storage.create({
                            name: templateId,
                            filter: JSON.stringify(templateData),
                            isGlobal: true,
                        });
                        const response = (0, types_1.createStandardResponse)('create-template', `Template "${args.name}" created successfully`, { template: templateData }, { sourceProjectId: args.projectId, taskCount: tasks.length });
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                                },
                            ],
                        };
                    }
                    catch (error) {
                        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to create template: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    }
                }
                case 'list': {
                    try {
                        const savedFilters = await storage.list();
                        // Convert saved filters back to templates
                        const templates = savedFilters
                            .filter((f) => f.name.startsWith('template_'))
                            .map((f) => {
                            try {
                                return JSON.parse(f.filter);
                            }
                            catch {
                                return null;
                            }
                        })
                            .filter((t) => t !== null);
                        const response = (0, types_1.createStandardResponse)('list-templates', `Retrieved ${templates.length} template${templates.length !== 1 ? 's' : ''}`, { templates }, { count: templates.length });
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                                },
                            ],
                        };
                    }
                    catch (error) {
                        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to list templates: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    }
                }
                case 'get': {
                    if (!args.id) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Template ID is required');
                    }
                    try {
                        const savedFilter = await storage.findByName(args.id);
                        if (!savedFilter) {
                            throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Template with ID ${args.id} not found`);
                        }
                        const template = JSON.parse(savedFilter.filter);
                        const response = (0, types_1.createStandardResponse)('get-template', `Retrieved template "${template.name}"`, { template });
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                                },
                            ],
                        };
                    }
                    catch (error) {
                        if (error instanceof types_1.MCPError)
                            throw error;
                        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to get template: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    }
                }
                case 'update': {
                    if (!args.id) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Template ID is required');
                    }
                    try {
                        const savedFilter = await storage.findByName(args.id);
                        if (!savedFilter) {
                            throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Template with ID ${args.id} not found`);
                        }
                        const template = JSON.parse(savedFilter.filter);
                        // Update template fields
                        if (args.name !== undefined)
                            template.name = args.name;
                        if (args.description !== undefined)
                            template.description = args.description;
                        if (args.tags !== undefined)
                            template.tags = args.tags;
                        // Update the saved filter by finding it first
                        const existingFilter = await storage.findByName(args.id);
                        if (existingFilter) {
                            await storage.update(existingFilter.id, {
                                filter: JSON.stringify(template),
                            });
                        }
                        const response = (0, types_1.createStandardResponse)('update-template', `Template "${template.name}" updated successfully`, { template });
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                                },
                            ],
                        };
                    }
                    catch (error) {
                        if (error instanceof types_1.MCPError)
                            throw error;
                        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to update template: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    }
                }
                case 'delete': {
                    if (!args.id) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Template ID is required');
                    }
                    try {
                        const savedFilter = await storage.findByName(args.id);
                        if (!savedFilter) {
                            throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Template with ID ${args.id} not found`);
                        }
                        const template = JSON.parse(savedFilter.filter);
                        await storage.delete(savedFilter.id);
                        const response = (0, types_1.createStandardResponse)('delete-template', `Template "${template.name}" deleted successfully`, { deletedId: args.id });
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                                },
                            ],
                        };
                    }
                    catch (error) {
                        if (error instanceof types_1.MCPError)
                            throw error;
                        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to delete template: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    }
                }
                case 'instantiate': {
                    if (!args.id || !args.projectName) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'id and projectName are required for instantiating a template');
                    }
                    try {
                        const savedFilter = await storage.findByName(args.id);
                        if (!savedFilter) {
                            throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Template with ID ${args.id} not found`);
                        }
                        const template = JSON.parse(savedFilter.filter);
                        // Create new project from template
                        const projectData = {
                            title: applyVariables(args.projectName, args.variables || {}),
                            ...(template.projectData.description && {
                                description: applyVariables(template.projectData.description, args.variables || {}),
                            }),
                            ...(args.parentProjectId && { parent_project_id: args.parentProjectId }),
                        };
                        if (template.projectData.hex_color) {
                            projectData.hex_color = template.projectData.hex_color;
                        }
                        const newProject = await client.projects.createProject(projectData);
                        logger_1.logger.info('Created project from template', {
                            projectId: newProject.id,
                            templateId: args.id,
                        });
                        // Create tasks from template
                        const createdTasks = [];
                        for (const taskTemplate of template.tasks) {
                            try {
                                const taskData = {
                                    title: applyVariables(taskTemplate.title, args.variables || {}),
                                    project_id: newProject.id ?? 0,
                                    ...(taskTemplate.description && {
                                        description: applyVariables(taskTemplate.description, args.variables || {}),
                                    }),
                                    ...(taskTemplate.due_date && { due_date: taskTemplate.due_date }),
                                    ...(taskTemplate.priority !== undefined && { priority: taskTemplate.priority }),
                                    ...(taskTemplate.position !== undefined && { position: taskTemplate.position }),
                                };
                                const createdTask = await client.tasks.createTask(newProject.id ?? 0, taskData);
                                createdTasks.push(createdTask);
                                // Add labels if any
                                if (taskTemplate.labels && taskTemplate.labels.length > 0) {
                                    try {
                                        await client.tasks.updateTaskLabels(createdTask.id ?? 0, {
                                            label_ids: taskTemplate.labels,
                                        });
                                    }
                                    catch (labelError) {
                                        logger_1.logger.warn('Failed to add labels to task', {
                                            taskId: createdTask.id,
                                            labels: taskTemplate.labels,
                                            error: labelError,
                                        });
                                    }
                                }
                            }
                            catch (taskError) {
                                logger_1.logger.warn('Failed to create task from template', {
                                    taskTitle: taskTemplate.title,
                                    error: taskError,
                                });
                            }
                        }
                        const response = (0, types_1.createStandardResponse)('instantiate-template', `Project "${newProject.title}" created from template "${template.name}"`, {
                            project: newProject,
                            createdTasks: createdTasks.length,
                            failedTasks: template.tasks.length - createdTasks.length,
                        }, { templateId: args.id, templateName: template.name });
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                                },
                            ],
                        };
                    }
                    catch (error) {
                        if (error instanceof types_1.MCPError)
                            throw error;
                        throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, `Failed to instantiate template: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    }
                }
                default:
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Unknown subcommand: ${String(args.subcommand)}`);
            }
        }
        catch (error) {
            if (error instanceof types_1.MCPError) {
                throw error;
            }
            throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, `Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    });
}
/**
 * Escape special regex characters in a string
 */
function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
/**
 * Apply variable substitution to a string
 */
function applyVariables(text, variables) {
    if (!text)
        return '';
    let result = text;
    // Apply custom variables
    for (const [key, value] of Object.entries(variables)) {
        const escaped = escapeRegex(key);
        const pattern = new RegExp(`{{${escaped}}}`, 'g');
        result = result.replace(pattern, value);
    }
    // Apply built-in variables
    const today = new Date().toISOString().split('T')[0] || '';
    const now = new Date().toISOString();
    result = result.replace(/{{TODAY}}/g, today);
    result = result.replace(/{{NOW}}/g, now);
    return result;
}
//# sourceMappingURL=templates.js.map