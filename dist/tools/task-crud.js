"use strict";
/**
 * Individual Task CRUD Tool
 * Handles basic task operations: create, get, update, delete, list
 * Replaces monolithic tasks tool with focused individual tool
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTaskCrudTool = registerTaskCrudTool;
const zod_1 = require("zod");
const types_1 = require("../types");
const client_1 = require("../client");
const logger_1 = require("../utils/logger");
const index_1 = require("../storage/index");
const index_2 = require("./tasks/filtering/index");
const error_handler_1 = require("../utils/error-handler");
const simple_response_1 = require("../utils/simple-response");
/**
 * Get session-scoped storage instance
 */
async function getSessionStorage(authManager) {
    const session = authManager.getSession();
    const sessionId = session.apiToken ? `${session.apiUrl}:${session.apiToken.substring(0, 8)}` : 'anonymous';
    return index_1.storageManager.getStorage(sessionId, session.userId, session.apiUrl);
}
/**
 * List tasks with optional filtering
 */
async function listTasks(args, storage) {
    try {
        // Execute the complete filtering workflow using the orchestrator
        const filteringResult = await index_2.TaskFilteringOrchestrator.executeTaskFiltering(args, storage);
        // Determine filtering method message
        let filteringMessage = '';
        if (args.filter) {
            if (filteringResult.metadata?.serverSideFilteringUsed) {
                filteringMessage = ' (filtered server-side)';
            }
            else if (filteringResult.metadata?.serverSideFilteringAttempted) {
                filteringMessage = ' (filtered client-side - server-side fallback)';
            }
            else {
                filteringMessage = ' (filtered client-side)';
            }
        }
        const tasks = filteringResult.tasks || [];
        const metadata = filteringResult.metadata || {};
        // Type the filtering metadata properly
        const filteringMetadata = metadata;
        const response = (0, simple_response_1.createSuccessResponse)('list-tasks', `Found ${tasks.length} tasks${filteringMessage}`, { tasks: tasks }, // Convert from node-vikunja Task to our Task interface
        {
            count: tasks.length,
            filteringMethod: filteringMetadata.serverSideFilteringUsed ? 'server-side' :
                filteringMetadata.serverSideFilteringAttempted ? 'client-side-fallback' : 'client-side',
            ...metadata,
        });
        logger_1.logger.debug('Task CRUD tool response', { operation: 'list', itemCount: tasks.length });
        return {
            content: (0, simple_response_1.formatMcpResponse)(response)
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        // Log the full error for debugging filter issues
        logger_1.logger.error('Task list error:', {
            error: error instanceof Error ? error.message : String(error),
            filter: args.filter,
            filterId: args.filterId,
        });
        throw (0, error_handler_1.handleFetchError)(error, 'list tasks');
    }
}
/**
 * Register individual task CRUD tool
 */
function registerTaskCrudTool(server, authManager, clientFactory) {
    server.tool('vikunja_task_crud', 'Manage individual tasks: create, get, update, delete, list', {
        operation: zod_1.z.enum(['create', 'get', 'update', 'delete', 'list']),
        // Task creation/update fields
        title: zod_1.z.string().optional(),
        description: zod_1.z.string().optional(),
        projectId: zod_1.z.number().optional(),
        dueDate: zod_1.z.string().optional(),
        priority: zod_1.z.number().min(0).max(5).optional(),
        labels: zod_1.z.array(zod_1.z.number()).optional(),
        assignees: zod_1.z.array(zod_1.z.number()).optional(),
        // Recurring task fields
        repeatAfter: zod_1.z.number().min(0).optional(),
        repeatMode: zod_1.z.enum(['day', 'week', 'month', 'year']).optional(),
        // Query fields
        id: zod_1.z.number().optional(),
        filter: zod_1.z.string().optional(),
        filterId: zod_1.z.string().optional(),
        page: zod_1.z.number().optional(),
        perPage: zod_1.z.number().optional(),
        sort: zod_1.z.string().optional(),
        search: zod_1.z.string().optional(),
        // List specific filters
        allProjects: zod_1.z.boolean().optional(),
        done: zod_1.z.boolean().optional(),
        // Session ID for AORP response tracking
        sessionId: zod_1.z.string().optional(),
    }, async (args) => {
        try {
            logger_1.logger.debug('Executing task CRUD tool', { operation: args.operation, args });
            // Check authentication
            if (!authManager.isAuthenticated()) {
                throw (0, error_handler_1.createAuthRequiredError)('access task CRUD operations');
            }
            // Set the client factory for this request if provided
            if (clientFactory) {
                await (0, client_1.setGlobalClientFactory)(clientFactory);
            }
            // Test client connection
            await (0, client_1.getClientFromContext)();
            switch (args.operation) {
                case 'list': {
                    const storage = await getSessionStorage(authManager);
                    return listTasks(args, storage);
                }
                case 'create': {
                    const { createTask } = await import('./tasks/crud/index.js');
                    // Filter args to ensure required properties are present
                    if (args.projectId === undefined) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'projectId is required to create a task');
                    }
                    return createTask(args);
                }
                case 'get': {
                    const { getTask } = await import('./tasks/crud/index.js');
                    // Filter args to ensure required properties are present
                    if (args.id === undefined) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task ID is required to get a task');
                    }
                    return getTask(args);
                }
                case 'update': {
                    const { updateTask } = await import('./tasks/crud/index.js');
                    // Filter args to ensure required properties are present
                    if (args.id === undefined) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task ID is required to update a task');
                    }
                    return updateTask(args);
                }
                case 'delete': {
                    const { deleteTask } = await import('./tasks/crud/index.js');
                    // Filter args to ensure required properties are present
                    if (args.id === undefined) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task ID is required to delete a task');
                    }
                    return deleteTask(args);
                }
                default:
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Unknown operation: ${String(args.operation)}`);
            }
        }
        catch (error) {
            if (error instanceof types_1.MCPError) {
                throw error;
            }
            throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, `Task CRUD operation error: ${error instanceof Error ? error.message : String(error)}`);
        }
    });
}
//# sourceMappingURL=task-crud.js.map