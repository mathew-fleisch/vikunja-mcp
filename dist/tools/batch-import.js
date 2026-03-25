"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerBatchImportTool = registerBatchImportTool;
const zod_1 = require("zod");
const client_1 = require("../client");
const logger_1 = require("../utils/logger");
const types_1 = require("../types");
const InputParserFactory_1 = require("../parsers/InputParserFactory");
const EntityResolver_1 = require("../services/EntityResolver");
const TaskCreationService_1 = require("../services/TaskCreationService");
const BatchImportResponseFormatter_1 = require("../formatters/BatchImportResponseFormatter");
const MAX_BATCH_SIZE = 100;
/* ===================================================================
 * BATCH IMPORT ORCHESTRATION
 * Main tool registration and orchestration layer for batch task import
 * =================================================================== */
function registerBatchImportTool(server, authManager, _clientFactory) {
    server.tool('vikunja_batch_import', 'Import tasks in bulk from CSV or JSON formats with error handling and dry-run support', {
        projectId: zod_1.z.number(),
        format: zod_1.z.enum(['csv', 'json']),
        data: zod_1.z.string(),
        skipErrors: zod_1.z.boolean().optional(),
        dryRun: zod_1.z.boolean().optional(),
    }, async (args) => {
        try {
            logger_1.logger.debug('Executing batch import', {
                projectId: args.projectId,
                format: args.format,
                skipErrors: args.skipErrors,
                dryRun: args.dryRun,
            });
            // Authentication check
            if (!authManager.isAuthenticated()) {
                throw new types_1.MCPError(types_1.ErrorCode.AUTH_REQUIRED, 'Authentication required. Please use vikunja_auth.connect first.');
            }
            const client = await (0, client_1.getClientFromContext)();
            const responseFormatter = new BatchImportResponseFormatter_1.BatchImportResponseFormatter();
            // Parse input data
            const parseOptions = {
                format: args.format,
                data: args.data,
                ...(args.skipErrors !== undefined && { skipErrors: args.skipErrors }),
            };
            const tasks = (0, InputParserFactory_1.parseInputData)(parseOptions);
            // Validate tasks
            if (tasks.length === 0) {
                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'No valid tasks found to import');
            }
            if (tasks.length > MAX_BATCH_SIZE) {
                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Batch size exceeds maximum limit of ${MAX_BATCH_SIZE} tasks. Please split your import into smaller batches.`);
            }
            // Handle dry run
            if (args.dryRun) {
                return {
                    content: [{
                            type: 'text',
                            text: `Validation successful. ${tasks.length} tasks ready to import.`,
                        }],
                };
            }
            // Initialize services
            const entityResolver = new EntityResolver_1.EntityResolver();
            const taskCreationService = new TaskCreationService_1.TaskCreationService();
            // Resolve entities (labels and users)
            const entityResult = await entityResolver.resolveEntities(client);
            const { userFetchFailedDueToAuth } = entityResult;
            // Process tasks
            const result = {
                success: 0,
                failed: 0,
                errors: [],
                createdTasks: [],
            };
            for (let i = 0; i < tasks.length; i++) {
                const task = tasks[i];
                if (!task)
                    continue;
                try {
                    const creationResult = await taskCreationService.createTask(task, args.projectId, client, entityResult, args.skipErrors === true);
                    if (creationResult.success) {
                        result.success++;
                        if (creationResult.taskId) {
                            result.createdTasks.push({
                                id: creationResult.taskId,
                                title: creationResult.title,
                            });
                        }
                        if (creationResult.warnings?.length) {
                            if (!result.warnings)
                                result.warnings = [];
                            creationResult.warnings.forEach((warning) => {
                                (result.warnings || []).push({
                                    taskId: creationResult.taskId || 0,
                                    title: creationResult.title,
                                    warning,
                                });
                            });
                        }
                    }
                    else {
                        result.failed++;
                        result.errors.push({
                            index: i,
                            title: task.title,
                            error: creationResult.error || 'Unknown error',
                        });
                    }
                }
                catch (error) {
                    result.failed++;
                    result.errors.push({
                        index: i,
                        title: task.title,
                        error: error instanceof Error ? error.message : 'Unknown error',
                    });
                    if (!args.skipErrors) {
                        throw error;
                    }
                }
            }
            // Format and return response
            const hasAssignees = tasks.some((t) => t.assignees && t.assignees.length > 0);
            const responseText = responseFormatter.formatResult(result, userFetchFailedDueToAuth, hasAssignees);
            return {
                content: [{
                        type: 'text',
                        text: responseText,
                    }],
            };
        }
        catch (error) {
            if (error instanceof types_1.MCPError) {
                return {
                    content: [{ type: 'text', text: error.message }],
                };
            }
            logger_1.logger.error('Batch import error', {
                error: error instanceof Error ? error.stack : String(error),
                message: error instanceof Error ? error.message : 'Unknown error',
            });
            return {
                content: [{
                        type: 'text',
                        text: `Failed to import tasks: ${error instanceof Error ? error.message : String(error)}`,
                    }],
            };
        }
    });
}
//# sourceMappingURL=batch-import.js.map