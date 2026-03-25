"use strict";
/**
 * Client-side filtering strategy
 *
 * This strategy loads all tasks from the API and then applies filtering
 * logic on the client side. This is the traditional approach that works
 * with all versions of Vikunja but may be less efficient for large datasets.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientSideFilteringStrategy = void 0;
const client_1 = require("../../client");
const validation_1 = require("../../tools/tasks/validation");
const filtering_1 = require("../../tools/tasks/filtering");
const logger_1 = require("../logger");
class ClientSideFilteringStrategy {
    async execute(params) {
        const { args, filterExpression, filterString, params: apiParams } = params;
        const client = await (0, client_1.getClientFromContext)();
        logger_1.logger.info('Using client-side filtering', {
            filter: filterString,
            endpoint: args.projectId && !args.allProjects ? 'getProjectTasks' : 'getAllTasks'
        });
        // Load tasks without server-side filtering
        let tasks;
        if (args.projectId !== undefined && !args.allProjects) {
            // Validate project ID
            (0, validation_1.validateId)(args.projectId, 'projectId');
            // Get tasks for specific project without filter
            tasks = await client.tasks.getProjectTasks(args.projectId, apiParams);
        }
        else {
            // Get all tasks across all projects without filter  
            tasks = await client.tasks.getAllTasks(apiParams);
        }
        logger_1.logger.info('Tasks loaded for client-side filtering', {
            totalTasksLoaded: tasks?.length || 0,
            filter: filterString
        });
        // Apply client-side filtering if we have a filter expression
        const safeTasks = tasks || [];
        let filteredTasks = safeTasks;
        if (filterExpression) {
            const originalCount = safeTasks.length;
            filteredTasks = (0, filtering_1.applyFilter)(safeTasks, filterExpression);
            logger_1.logger.debug('Applied client-side filter', {
                originalCount,
                filteredCount: filteredTasks?.length || 0,
                filter: filterString,
            });
        }
        return {
            tasks: filteredTasks || [],
            metadata: {
                serverSideFilteringUsed: false,
                serverSideFilteringAttempted: false,
                clientSideFiltering: Boolean(filterExpression),
                filteringNote: 'Client-side filtering applied (server-side disabled in development)'
            }
        };
    }
}
exports.ClientSideFilteringStrategy = ClientSideFilteringStrategy;
//# sourceMappingURL=ClientSideFilteringStrategy.js.map