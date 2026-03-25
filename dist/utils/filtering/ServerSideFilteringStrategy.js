"use strict";
/**
 * Server-side filtering strategy
 *
 * This strategy attempts to use Vikunja's server-side filtering capabilities
 * by passing filter parameters directly to the API. This is the most efficient
 * approach when the server supports advanced filtering.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServerSideFilteringStrategy = void 0;
const client_1 = require("../../client");
const validation_1 = require("../../tools/tasks/validation");
const logger_1 = require("../logger");
const types_1 = require("../../types");
class ServerSideFilteringStrategy {
    async execute(params) {
        const { args, filterString, params: apiParams } = params;
        if (!filterString) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Server-side filtering requires a filter string');
        }
        const client = await (0, client_1.getClientFromContext)();
        const serverParams = { ...apiParams, filter: filterString };
        logger_1.logger.info('Attempting server-side filtering', {
            filter: filterString,
            endpoint: args.projectId && !args.allProjects ? 'getProjectTasks' : 'getAllTasks'
        });
        let tasks;
        try {
            if (args.projectId !== undefined && !args.allProjects) {
                // Validate project ID
                (0, validation_1.validateId)(args.projectId, 'projectId');
                // Get tasks for specific project with server-side filter
                tasks = await client.tasks.getProjectTasks(args.projectId, serverParams);
            }
            else {
                // Get all tasks across all projects with server-side filter
                tasks = await client.tasks.getAllTasks(serverParams);
            }
            logger_1.logger.info('Server-side filtering completed successfully', {
                taskCount: tasks?.length || 0,
                filter: filterString
            });
            return {
                tasks: tasks || [],
                metadata: {
                    serverSideFilteringUsed: true,
                    serverSideFilteringAttempted: true,
                    clientSideFiltering: false,
                    filteringNote: 'Server-side filtering used (modern Vikunja)'
                }
            };
        }
        catch (error) {
            logger_1.logger.error('Server-side filtering failed', {
                error: error instanceof Error ? error.message : String(error),
                filter: filterString
            });
            // Re-throw the error to be handled by the calling code
            throw error;
        }
    }
}
exports.ServerSideFilteringStrategy = ServerSideFilteringStrategy;
//# sourceMappingURL=ServerSideFilteringStrategy.js.map