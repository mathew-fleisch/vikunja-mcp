"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerFiltersTool = registerFiltersTool;
const zod_1 = require("zod");
const storage_1 = require("../storage");
const filters_1 = require("../utils/filters");
const logger_1 = require("../utils/logger");
const types_1 = require("../types");
const types_2 = require("../types");
const error_handler_1 = require("../utils/error-handler");
const response_factory_1 = require("../utils/response-factory");
const response_factory_2 = require("../utils/response-factory");
/**
 * Schema for listing filters
 */
const ListFiltersSchema = zod_1.z.object({
    projectId: zod_1.z.number().optional().describe('Filter by project ID'),
    global: zod_1.z.boolean().optional().describe('Show only global filters'),
});
/**
 * Schema for getting a filter
 */
const GetFilterSchema = zod_1.z.object({
    id: zod_1.z.string().describe('Filter ID'),
});
/**
 * Schema for creating a filter
 */
const CreateFilterSchema = zod_1.z.object({
    name: zod_1.z.string().optional().describe('Filter name'),
    title: zod_1.z.string().optional().describe('Filter title (alias for name)'),
    description: zod_1.z.string().optional().describe('Filter description'),
    filter: zod_1.z.string().optional().describe('Filter query string'),
    filters: zod_1.z.object({
        filter_by: zod_1.z.array(zod_1.z.string()).optional(),
        filter_value: zod_1.z.array(zod_1.z.string()).optional(),
        filter_comparator: zod_1.z.array(zod_1.z.string()).optional(),
        filter_concat: zod_1.z.string().optional(),
    }).optional().describe('Filter conditions object'),
    projectId: zod_1.z.number().optional().describe('Project ID (for project-specific filters)'),
    isGlobal: zod_1.z.boolean().default(false).describe('Whether the filter is globally accessible'),
    is_favorite: zod_1.z.boolean().optional().describe('Whether the filter is marked as favorite'),
}).refine(data => (data.name || data.title) && (data.filter || data.filters), {
    message: 'Either name or title must be provided, and either filter or filters must be provided'
});
/**
 * Schema for updating a filter
 */
const UpdateFilterSchema = zod_1.z.object({
    id: zod_1.z.string().describe('Filter ID'),
    name: zod_1.z.string().optional().describe('New filter name'),
    description: zod_1.z.string().optional().describe('New filter description'),
    filter: zod_1.z.string().optional().describe('New filter query string'),
    projectId: zod_1.z.number().optional().describe('New project ID'),
    isGlobal: zod_1.z.boolean().optional().describe('Whether the filter is globally accessible'),
});
/**
 * Schema for deleting a filter
 */
const DeleteFilterSchema = zod_1.z.object({
    id: zod_1.z.string().describe('Filter ID'),
});
/**
 * Schema for building a filter
 */
const BuildFilterSchema = zod_1.z.object({
    conditions: zod_1.z
        .array(zod_1.z.object({
        field: zod_1.z.enum([
            'done',
            'priority',
            'percentDone',
            'dueDate',
            'assignees',
            'labels',
            'created',
            'updated',
            'title',
            'description',
        ]),
        operator: zod_1.z.enum(['=', '!=', '>', '>=', '<', '<=', 'like', 'in', 'not in']),
        value: zod_1.z.union([
            zod_1.z.string(),
            zod_1.z.number(),
            zod_1.z.boolean(),
            zod_1.z.array(zod_1.z.union([zod_1.z.string(), zod_1.z.number()])),
        ]),
    }))
        .describe('Filter conditions'),
    groupOperator: zod_1.z.enum(['&&', '||']).optional().describe('Operator to combine conditions'),
});
/**
 * Schema for validating a filter
 */
const ValidateFilterSchema = zod_1.z.object({
    filter: zod_1.z.string().describe('Filter query string to validate'),
});
/**
 * Get session-scoped storage instance
 */
async function getSessionStorage(authManager) {
    const session = authManager.getSession();
    const sessionId = session.apiToken ? `${session.apiUrl}:${session.apiToken.substring(0, 8)}` : 'anonymous';
    return storage_1.storageManager.getStorage(sessionId, session.userId, session.apiUrl);
}
/**
 * Register filters tool
 */
function registerFiltersTool(server, authManager, _clientFactory) {
    server.tool('vikunja_filters', 'Manage and build advanced filters for tasks and projects with validation', {
        action: zod_1.z.enum(['list', 'get', 'create', 'update', 'delete', 'build', 'validate']),
        parameters: zod_1.z.record(zod_1.z.unknown()),
    }, async ({ action, parameters }) => {
        logger_1.logger.info(`Executing vikunja_filters action: ${action}`);
        try {
            const storage = await getSessionStorage(authManager);
            switch (action) {
                case 'list': {
                    const params = ListFiltersSchema.parse(parameters);
                    logger_1.logger.debug(`Listing filters with params:`, params);
                    let filters = await storage.list();
                    if (params.projectId !== undefined) {
                        filters = await storage.getByProject(params.projectId);
                    }
                    else if (params.global !== undefined) {
                        filters = filters.filter((f) => f.isGlobal === params.global);
                    }
                    const response = (0, types_1.createStandardResponse)('list-saved-filters', `Found ${filters.length} saved filter${filters.length !== 1 ? 's' : ''}`, {
                        filters: filters.map((f) => ({
                            id: f.id,
                            name: f.name,
                            description: f.description,
                            filter: f.filter,
                            projectId: f.projectId,
                            isGlobal: f.isGlobal,
                            created: f.created.toISOString(),
                            updated: f.updated.toISOString(),
                        })),
                    }, { count: filters.length });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(response), // createStandardResponse returns AORP object, format as markdown
                            },
                        ],
                    };
                }
                case 'get': {
                    const params = GetFilterSchema.parse(parameters);
                    logger_1.logger.debug(`Getting filter with id: ${params.id}`);
                    const filter = await storage.get(params.id);
                    if (!filter) {
                        throw new types_2.MCPError(types_2.ErrorCode.NOT_FOUND, `Filter with id ${params.id} not found`);
                    }
                    const response = (0, types_1.createStandardResponse)('get-saved-filter', `Retrieved filter "${filter.name}"`, {
                        filter: {
                            id: filter.id,
                            name: filter.name,
                            description: filter.description,
                            filter: filter.filter,
                            projectId: filter.projectId,
                            isGlobal: filter.isGlobal,
                            created: filter.created.toISOString(),
                            updated: filter.updated.toISOString(),
                        },
                    });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(response), // createStandardResponse returns AORP object, format as markdown
                            },
                        ],
                    };
                }
                case 'create': {
                    const params = CreateFilterSchema.parse(parameters);
                    // Use title as name if name is not provided
                    // Schema validation ensures at least one of name/title is provided
                    const name = params.name ?? params.title;
                    logger_1.logger.debug(`Creating filter with name: ${name}`);
                    let filterString = params.filter;
                    if (!filterString && params.filters) {
                        const builder = new filters_1.FilterBuilder();
                        const { filter_by, filter_value, filter_comparator, filter_concat } = params.filters;
                        if (filter_by && filter_value && filter_comparator) {
                            // Collect all conditions first, then build the filter
                            const conditions = [];
                            for (let i = 0; i < filter_by.length; i++) {
                                const field = filter_by[i];
                                const value = filter_value?.[i];
                                const comparator = filter_comparator?.[i];
                                if (!value || !field || !comparator)
                                    continue;
                                // Validate field and operator are valid enums
                                const validField = field;
                                const validComparator = comparator;
                                let typedValue = value;
                                if (validField === 'priority' || validField === 'percentDone') {
                                    typedValue = Number(value);
                                }
                                else if (validField === 'done') {
                                    typedValue = value === 'true';
                                }
                                conditions.push({ field: validField, operator: validComparator, value: typedValue });
                            }
                            // Build filter with all conditions
                            if (conditions.length > 0) {
                                const firstCondition = conditions[0];
                                if (firstCondition) {
                                    builder.where(firstCondition.field, firstCondition.operator, firstCondition.value);
                                }
                                for (let i = 1; i < conditions.length; i++) {
                                    const condition = conditions[i];
                                    if (condition) {
                                        if (filter_concat === '||') {
                                            builder.or();
                                        }
                                        else {
                                            builder.and();
                                        }
                                        builder.where(condition.field, condition.operator, condition.value);
                                    }
                                }
                            }
                        }
                        filterString = builder.toString();
                    }
                    if (!filterString) {
                        throw (0, error_handler_1.createValidationError)('No filter conditions provided');
                    }
                    const existing = await storage.findByName(name || '');
                    if (existing) {
                        throw (0, error_handler_1.createValidationError)(`Filter with name "${name}" already exists`);
                    }
                    const filter = await storage.create({
                        name: name || '',
                        filter: filterString,
                        isGlobal: params.isGlobal || params.is_favorite || false,
                        ...(params.description && { description: params.description }),
                        ...(params.projectId !== undefined && { projectId: params.projectId }),
                    });
                    const response = (0, types_1.createStandardResponse)('create-saved-filter', `Filter "${filter.name}" saved successfully`, {
                        filter: {
                            id: filter.id,
                            name: filter.name,
                            description: filter.description,
                            filter: filter.filter,
                            projectId: filter.projectId,
                            isGlobal: filter.isGlobal,
                            created: filter.created.toISOString(),
                            updated: filter.updated.toISOString(),
                        },
                    });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(response), // createStandardResponse returns AORP object, format as markdown
                            },
                        ],
                    };
                }
                case 'update': {
                    const params = UpdateFilterSchema.parse(parameters);
                    logger_1.logger.debug(`Updating filter with id: ${params.id}`);
                    const { id, ...updates } = params;
                    // If renaming, check for duplicate names
                    if (updates.name) {
                        const existing = await storage.findByName(updates.name);
                        if (existing && existing.id !== id) {
                            throw (0, error_handler_1.createValidationError)(`Filter with name "${updates.name}" already exists`);
                        }
                    }
                    const updateData = {};
                    if (updates.name !== undefined)
                        updateData.name = updates.name;
                    if (updates.description !== undefined)
                        updateData.description = updates.description;
                    if (updates.filter !== undefined)
                        updateData.filter = updates.filter;
                    if (updates.projectId !== undefined)
                        updateData.projectId = updates.projectId;
                    if (updates.isGlobal !== undefined)
                        updateData.isGlobal = updates.isGlobal;
                    const filter = await storage.update(id, updateData);
                    const affectedFields = Object.keys(updateData).filter((key) => updateData[key] !== undefined);
                    const response = (0, types_1.createStandardResponse)('update-saved-filter', `Filter "${filter.name}" updated successfully`, {
                        filter: {
                            id: filter.id,
                            name: filter.name,
                            description: filter.description,
                            filter: filter.filter,
                            projectId: filter.projectId,
                            isGlobal: filter.isGlobal,
                            created: filter.created.toISOString(),
                            updated: filter.updated.toISOString(),
                        },
                    }, { affectedFields });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(response), // createStandardResponse returns AORP object, format as markdown
                            },
                        ],
                    };
                }
                case 'delete': {
                    const params = DeleteFilterSchema.parse(parameters);
                    logger_1.logger.debug(`Deleting filter with id: ${params.id}`);
                    const filter = await storage.get(params.id);
                    if (!filter) {
                        throw new types_2.MCPError(types_2.ErrorCode.NOT_FOUND, `Filter with id ${params.id} not found`);
                    }
                    await storage.delete(params.id);
                    const response = (0, types_1.createStandardResponse)('delete-saved-filter', `Filter "${filter.name}" deleted successfully`, { success: true });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(response), // createStandardResponse returns AORP object, format as markdown
                            },
                        ],
                    };
                }
                case 'build': {
                    const params = BuildFilterSchema.parse(parameters);
                    logger_1.logger.debug(`Building filter from conditions`);
                    const builder = new filters_1.FilterBuilder();
                    params.conditions.forEach((condition, index) => {
                        if (index > 0 && params.groupOperator === '||') {
                            builder.or();
                        }
                        builder.where(condition.field, condition.operator, condition.value);
                    });
                    const filterString = builder.toString();
                    const response = (0, types_1.createStandardResponse)('build-filter', 'Filter built successfully', {
                        filter: filterString,
                        valid: true,
                        warnings: [],
                    }, { conditionCount: params.conditions.length });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(response), // createStandardResponse returns AORP object, format as markdown
                            },
                        ],
                    };
                }
                case 'validate': {
                    const params = ValidateFilterSchema.parse(parameters);
                    logger_1.logger.debug(`Validating filter: ${params.filter}`);
                    // Parse the filter string using our secure parser
                    const parseResult = (0, filters_1.parseFilterString)(params.filter);
                    if (!parseResult.expression) {
                        const errorMsg = parseResult.error?.message || 'Invalid filter syntax';
                        throw (0, error_handler_1.createValidationError)(`Invalid filter: ${errorMsg}`);
                    }
                    // Validate the parsed expression
                    const validationResult = (0, filters_1.validateFilterExpression)(parseResult.expression);
                    const response = (0, types_1.createStandardResponse)('validate-filter', validationResult.valid ? 'Filter is valid' : 'Filter validation failed', {
                        valid: validationResult.valid,
                        warnings: validationResult.warnings || [],
                        errors: validationResult.errors || [],
                        filter: params.filter,
                    });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(response), // createStandardResponse returns AORP object, format as markdown
                            },
                        ],
                    };
                }
                default:
                    throw new types_2.MCPError(types_2.ErrorCode.NOT_IMPLEMENTED, `Unknown action: ${action}`);
            }
        }
        catch (error) {
            logger_1.logger.error(`Error in vikunja_filters tool:`, error);
            // Convert errors to proper AORP error responses for tests
            const operation = action === 'get' && error instanceof Error && error.message.includes('not found') ? 'get-saved-filter' :
                action === 'delete' && error instanceof Error && error.message.includes('not found') ? 'delete-saved-filter' :
                    action === 'create' && error instanceof Error && error.message.includes('already exists') ? 'create-saved-filter' :
                        action === 'update' && error instanceof Error && error.message.includes('already exists') ? 'update-saved-filter' :
                            `${action}-filter`;
            const aorpErrorResult = (0, response_factory_2.createAorpErrorResponse)(operation, error instanceof Error ? error.message : String(error));
            // Create compatibility result with required SimpleAorpResponse properties
            const compatibilityResult = {
                content: aorpErrorResult.content,
                immediate: {
                    status: 'error',
                    key_insight: aorpErrorResult.content.split('\n')[0] || 'Error occurred',
                    confidence: 0.0
                },
                summary: aorpErrorResult.content.split('\n')[0] || 'Error occurred',
                metadata: {
                    timestamp: aorpErrorResult.metadata?.timestamp || new Date().toISOString(),
                    operation: `${action}-filter`,
                    success: false,
                    ...(aorpErrorResult.metadata || {})
                }
            };
            return {
                content: [
                    {
                        type: 'text',
                        text: (0, response_factory_1.formatAorpAsMarkdown)(compatibilityResult),
                    },
                ],
            };
        }
    });
}
//# sourceMappingURL=filters.js.map