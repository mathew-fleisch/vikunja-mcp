"use strict";
/**
 * Task Relations Extensions
 * Handles task relation operations for Vikunja
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.relationSubcommands = exports.relationSchema = void 0;
exports.handleRelationSubcommands = handleRelationSubcommands;
const zod_1 = require("zod");
const types_1 = require("../types");
const client_1 = require("../client");
const logger_1 = require("../utils/logger");
const validation_1 = require("../utils/validation");
const error_handler_1 = require("../utils/error-handler");
const response_factory_1 = require("../utils/response-factory");
// Use shared validateId from utils/validation
// Relation kind mapping - matches the node-vikunja RelationKind enum
const RELATION_KIND_MAP = {
    unknown: 'unknown',
    subtask: 'subtask',
    parenttask: 'parenttask',
    related: 'related',
    duplicateof: 'duplicateof',
    duplicates: 'duplicates',
    blocking: 'blocking',
    blocked: 'blocked',
    precedes: 'precedes',
    follows: 'follows',
    copiedfrom: 'copiedfrom',
    copiedto: 'copiedto',
};
exports.relationSchema = {
    // Relation fields
    otherTaskId: zod_1.z.number().optional(),
    relationKind: zod_1.z
        .enum([
        'unknown',
        'subtask',
        'parenttask',
        'related',
        'duplicateof',
        'duplicates',
        'blocking',
        'blocked',
        'precedes',
        'follows',
        'copiedfrom',
        'copiedto',
    ])
        .optional(),
};
exports.relationSubcommands = ['relate', 'unrelate', 'relations'];
async function handleRelationSubcommands(args) {
    const client = await (0, client_1.getClientFromContext)();
    switch (args.subcommand) {
        case 'relate': {
            try {
                if (!args.id) {
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task ID is required');
                }
                (0, validation_1.validateId)(args.id, 'Task ID');
                if (!args.otherTaskId) {
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Other task ID is required');
                }
                (0, validation_1.validateId)(args.otherTaskId, 'Other task ID');
                if (!args.relationKind) {
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Relation kind is required');
                }
                const relationKind = RELATION_KIND_MAP[args.relationKind];
                if (!relationKind) {
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Invalid relation kind: ${args.relationKind}`);
                }
                // Create the relation
                await client.tasks.createTaskRelation(args.id, {
                    task_id: args.id,
                    other_task_id: args.otherTaskId,
                    relation_kind: relationKind,
                });
                // Fetch the updated task to show all relations
                const updatedTask = await client.tasks.getTask(args.id);
                const response = {
                    success: true,
                    operation: 'relate',
                    message: `Successfully created ${args.relationKind} relation between task ${args.id} and task ${args.otherTaskId}`,
                    task: updatedTask,
                    metadata: {
                        timestamp: new Date().toISOString(),
                        affectedFields: ['related_tasks'],
                    },
                };
                logger_1.logger.debug('Task relation created', {
                    taskId: args.id,
                    otherTaskId: args.otherTaskId,
                    relationKind: args.relationKind,
                });
                // Convert StandardTaskResponse to proper AORP response before formatting
                const aorpResponse = (0, response_factory_1.createStandardResponse)(response.operation || 'unknown', response.message || 'Operation completed', response, response.metadata);
                return {
                    content: [
                        {
                            type: 'text',
                            text: (0, response_factory_1.formatAorpAsMarkdown)(aorpResponse),
                        },
                    ],
                };
            }
            catch (error) {
                throw (0, error_handler_1.wrapToolError)(error, 'vikunja_tasks_relations', 'create task relation', `${args.id}-${args.otherTaskId}`);
            }
        }
        case 'unrelate': {
            try {
                if (!args.id) {
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task ID is required');
                }
                (0, validation_1.validateId)(args.id, 'Task ID');
                if (!args.otherTaskId) {
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Other task ID is required');
                }
                (0, validation_1.validateId)(args.otherTaskId, 'Other task ID');
                if (!args.relationKind) {
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Relation kind is required');
                }
                const relationKind = RELATION_KIND_MAP[args.relationKind];
                if (!relationKind) {
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Invalid relation kind: ${args.relationKind}`);
                }
                // Delete the relation
                await client.tasks.deleteTaskRelation(args.id, relationKind, args.otherTaskId);
                // Fetch the updated task to show remaining relations
                const updatedTask = await client.tasks.getTask(args.id);
                const response = {
                    success: true,
                    operation: 'unrelate',
                    message: `Successfully removed ${args.relationKind} relation between task ${args.id} and task ${args.otherTaskId}`,
                    task: updatedTask,
                    metadata: {
                        timestamp: new Date().toISOString(),
                        affectedFields: ['related_tasks'],
                    },
                };
                logger_1.logger.debug('Task relation removed', {
                    taskId: args.id,
                    otherTaskId: args.otherTaskId,
                    relationKind: args.relationKind,
                });
                // Convert StandardTaskResponse to proper AORP response before formatting
                const aorpResponse = (0, response_factory_1.createStandardResponse)(response.operation || 'unknown', response.message || 'Operation completed', response, response.metadata);
                return {
                    content: [
                        {
                            type: 'text',
                            text: (0, response_factory_1.formatAorpAsMarkdown)(aorpResponse),
                        },
                    ],
                };
            }
            catch (error) {
                throw (0, error_handler_1.wrapToolError)(error, 'vikunja_tasks_relations', 'remove task relation', `${args.id}-${args.otherTaskId}`);
            }
        }
        case 'relations': {
            try {
                if (!args.id) {
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Task ID is required');
                }
                (0, validation_1.validateId)(args.id, 'Task ID');
                // Fetch the task with its relations
                const task = await client.tasks.getTask(args.id);
                const response = {
                    success: true,
                    operation: 'relations',
                    message: `Found ${task.related_tasks?.length || 0} relations for task ${args.id}`,
                    task: task,
                    metadata: {
                        timestamp: new Date().toISOString(),
                        count: task.related_tasks?.length || 0,
                    },
                };
                logger_1.logger.debug('Task relations retrieved', {
                    taskId: args.id,
                    relationCount: task.related_tasks?.length || 0,
                });
                // Convert StandardTaskResponse to proper AORP response before formatting
                const aorpResponse = (0, response_factory_1.createStandardResponse)(response.operation || 'unknown', response.message || 'Operation completed', response, response.metadata);
                return {
                    content: [
                        {
                            type: 'text',
                            text: (0, response_factory_1.formatAorpAsMarkdown)(aorpResponse),
                        },
                    ],
                };
            }
            catch (error) {
                throw (0, error_handler_1.wrapToolError)(error, 'vikunja_tasks_relations', 'get task relations', args.id);
            }
        }
        default:
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Invalid relation subcommand');
    }
}
//# sourceMappingURL=tasks-relations.js.map