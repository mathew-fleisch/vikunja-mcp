"use strict";
/**
 * Export Tool
 * Handles exporting project data from Vikunja
 *
 * @warning Memory Usage: The export functionality loads entire project hierarchies
 * into memory. For very large projects with thousands of tasks or deeply nested
 * child projects, this could consume significant memory. Consider implementing
 * pagination or streaming for production use with large datasets.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerExportTool = registerExportTool;
const zod_1 = require("zod");
const types_1 = require("../types");
const response_factory_1 = require("../utils/response-factory");
const client_1 = require("../client");
const logger_1 = require("../utils/logger");
const validation_1 = require("../utils/validation");
/**
 * Recursively exports a project and its children
 */
async function exportProjectRecursive(client, projectId, includeChildren = false, visitedIds = new Set()) {
    const vikunjaClient = client;
    // Prevent infinite recursion
    if (visitedIds.has(projectId)) {
        throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, 'Circular reference detected in project hierarchy');
    }
    visitedIds.add(projectId);
    // Get project details
    const project = await vikunjaClient.projects.getProject(projectId);
    if (!project) {
        throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Project with ID ${projectId} not found`);
    }
    // Get all tasks for the project
    const tasks = await vikunjaClient.tasks.getProjectTasks(projectId);
    // Get all labels used in the project
    const labelIds = new Set();
    tasks.forEach((task) => {
        if (task.labels && Array.isArray(task.labels)) {
            task.labels.forEach((label) => {
                if (label.id) {
                    labelIds.add(label.id);
                }
            });
        }
    });
    // Fetch full label details
    const labels = [];
    for (const labelId of labelIds) {
        try {
            const label = await vikunjaClient.labels.getLabel(labelId);
            if (label) {
                labels.push(label);
            }
        }
        catch (error) {
            // Label might have been deleted, skip it
            logger_1.logger.warn(`Failed to fetch label ${labelId}:`, error);
        }
    }
    // Build export data
    const exportData = {
        project,
        tasks,
        labels,
        exported_at: new Date().toISOString(),
        version: '1.0.0',
    };
    // Export child projects if requested
    if (includeChildren && project.id) {
        const allProjects = await vikunjaClient.projects.getProjects({});
        const childProjects = allProjects.filter((p) => p.parent_project_id === project.id);
        if (childProjects.length > 0) {
            exportData.child_projects = [];
            for (const child of childProjects) {
                if (child.id) {
                    const childExport = await exportProjectRecursive(client, child.id, true, new Set(visitedIds));
                    exportData.child_projects.push(childExport);
                }
            }
        }
    }
    return exportData;
}
// Schema definitions
function registerExportTool(server, authManager, _clientFactory) {
    // Export project data
    server.tool('vikunja_export_project', 'Export project data including tasks, labels, and metadata in structured format', {
        projectId: zod_1.z.number().int().positive(),
        includeChildren: zod_1.z.boolean().optional().default(false),
    }, async (args) => {
        if (!authManager.isAuthenticated()) {
            throw new types_1.MCPError(types_1.ErrorCode.AUTH_REQUIRED, 'Authentication required. Please use vikunja_auth.connect first.');
        }
        // Export operations require JWT authentication
        if (authManager.getAuthType() !== 'jwt') {
            throw new types_1.MCPError(types_1.ErrorCode.PERMISSION_DENIED, 'Export operations require JWT authentication. Please reconnect using vikunja_auth.connect with JWT authentication.');
        }
        try {
            const { projectId, includeChildren } = args;
            (0, validation_1.validateId)(projectId, 'projectId');
            const client = await (0, client_1.getClientFromContext)();
            // Export the project data
            const exportData = await exportProjectRecursive(client, projectId, includeChildren);
            // Format the output as JSON
            const formattedData = JSON.stringify(exportData, null, 2);
            const response = (0, types_1.createStandardResponse)('success', 'Project exported successfully', {
                project_id: projectId,
                project_title: exportData.project.title,
                task_count: exportData.tasks.length,
                label_count: exportData.labels.length,
                child_project_count: exportData.child_projects?.length || 0,
                export_size_bytes: Buffer.byteLength(formattedData, 'utf8'),
                exported_at: exportData.exported_at,
                data: exportData,
            });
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
            // MCP validates schema before calling handler, so this is unreachable
            /* istanbul ignore if */
            if (error instanceof zod_1.z.ZodError) {
                /* istanbul ignore next 4 */
                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Invalid parameters: ${error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')}`);
            }
            throw error;
        }
    });
    // Request user data export
    server.tool('vikunja_request_user_export', 'Request a complete export of user data for privacy and backup purposes', {
        password: zod_1.z.string().min(1),
    }, async (args) => {
        try {
            const { password } = args;
            await (0, client_1.getClientFromContext)();
            // The node-vikunja client might not have this endpoint, so we'll make a direct API call
            const session = authManager.getSession();
            const baseUrl = session.apiUrl;
            const token = session.apiToken;
            if (!token) {
                throw new types_1.MCPError(types_1.ErrorCode.AUTH_REQUIRED, 'No authentication token available');
            }
            const httpResponse = await fetch(`${baseUrl}/user/export/request`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ password }),
            });
            if (!httpResponse.ok) {
                const errorData = (await httpResponse.json().catch(() => ({ message: null })));
                throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, errorData.message || `Failed to request export: ${httpResponse.statusText}`);
            }
            const result = (await httpResponse.json());
            const response = (0, types_1.createStandardResponse)('success', 'User data export requested successfully. You will receive an email when the export is ready.', result);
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
            // MCP validates schema before calling handler, so this is unreachable
            /* istanbul ignore if */
            if (error instanceof zod_1.z.ZodError) {
                /* istanbul ignore next 4 */
                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Invalid parameters: ${error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')}`);
            }
            throw error;
        }
    });
    // Download user data export
    server.tool('vikunja_download_user_export', 'Download previously requested user data export files', {
        password: zod_1.z.string().min(1),
    }, async (args) => {
        try {
            const { password } = args;
            await (0, client_1.getClientFromContext)();
            // The node-vikunja client might not have this endpoint, so we'll make a direct API call
            const session = authManager.getSession();
            const baseUrl = session.apiUrl;
            const token = session.apiToken;
            if (!token) {
                throw new types_1.MCPError(types_1.ErrorCode.AUTH_REQUIRED, 'No authentication token available');
            }
            const httpResponse = await fetch(`${baseUrl}/user/export/download`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ password }),
            });
            if (!httpResponse.ok) {
                const errorData = (await httpResponse.json().catch(() => ({ message: null })));
                throw new types_1.MCPError(types_1.ErrorCode.API_ERROR, errorData.message || `Failed to download export: ${httpResponse.statusText}`);
            }
            // The response should contain the export data
            const exportData = (await httpResponse.json());
            const response = (0, types_1.createStandardResponse)('success', 'User data export downloaded successfully', exportData);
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
            // MCP validates schema before calling handler, so this is unreachable
            /* istanbul ignore if */
            if (error instanceof zod_1.z.ZodError) {
                /* istanbul ignore next 4 */
                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Invalid parameters: ${error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')}`);
            }
            throw error;
        }
    });
}
//# sourceMappingURL=export.js.map