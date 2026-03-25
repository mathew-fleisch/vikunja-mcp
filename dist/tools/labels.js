"use strict";
/**
 * Labels Tool
 * Handles label operations for Vikunja
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerLabelsTool = registerLabelsTool;
const zod_1 = require("zod");
const types_1 = require("../types");
const validation_1 = require("../utils/validation");
const error_handler_1 = require("../utils/error-handler");
const client_1 = require("../client");
const response_factory_1 = require("../utils/response-factory");
// Use shared validateAndConvertId from utils/validation
function registerLabelsTool(server, authManager, _clientFactory) {
    server.tool('vikunja_labels', 'Manage task labels with full CRUD operations for organizing and categorizing tasks', {
        // Operation type
        subcommand: zod_1.z.enum(['list', 'get', 'create', 'update', 'delete']),
        // Common parameters
        id: zod_1.z.number().int().positive().optional(),
        // List parameters
        page: zod_1.z.number().int().positive().optional(),
        perPage: zod_1.z.number().int().positive().max(100).optional(),
        search: zod_1.z.string().optional(),
        // Create/Update parameters
        title: zod_1.z.string().min(1).optional(),
        description: zod_1.z.string().optional(),
        hexColor: zod_1.z
            .string()
            .regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color format')
            .optional(),
    }, async (args) => {
        if (!authManager.isAuthenticated()) {
            throw new types_1.MCPError(types_1.ErrorCode.AUTH_REQUIRED, 'Authentication required. Please use vikunja_auth.connect first.');
        }
        const client = await (0, client_1.getClientFromContext)();
        const subcommand = args.subcommand;
        try {
            switch (subcommand) {
                case 'list': {
                    const params = {};
                    if (args.page)
                        params.page = args.page;
                    if (args.perPage)
                        params.per_page = args.perPage;
                    if (args.search)
                        params.s = args.search;
                    const labelsResult = await client.labels.getLabels(params);
                    // Handle null/undefined response from API
                    const labels = labelsResult ?? [];
                    const response = (0, types_1.createStandardResponse)('list-labels', `Retrieved ${labels.length} label${labels.length !== 1 ? 's' : ''}`, { labels }, { count: labels.length, params });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                            },
                        ],
                    };
                }
                case 'get': {
                    if (args.id === undefined) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Label ID is required');
                    }
                    (0, validation_1.validateAndConvertId)(args.id, 'id');
                    const label = await client.labels.getLabel(args.id);
                    const response = (0, types_1.createStandardResponse)('get-label', `Retrieved label "${label.title}"`, { label });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                            },
                        ],
                    };
                }
                case 'create': {
                    if (!args.title) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Title is required');
                    }
                    const labelData = {
                        title: args.title,
                    };
                    if (args.description)
                        labelData.description = args.description;
                    if (args.hexColor)
                        labelData.hex_color = args.hexColor;
                    const label = await client.labels.createLabel(labelData);
                    const response = (0, types_1.createStandardResponse)('create-label', `Label "${label.title}" created successfully`, { label }, { affectedFields: Object.keys(labelData).filter(key => typeof key === 'string') });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                            },
                        ],
                    };
                }
                case 'update': {
                    if (args.id === undefined) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Label ID is required');
                    }
                    (0, validation_1.validateAndConvertId)(args.id, 'id');
                    if (!args.title && args.description === undefined && !args.hexColor) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'At least one field to update is required');
                    }
                    const updates = {};
                    if (args.title)
                        updates.title = args.title;
                    if (args.description !== undefined)
                        updates.description = args.description;
                    if (args.hexColor)
                        updates.hex_color = args.hexColor;
                    const label = await client.labels.updateLabel(args.id, updates);
                    const response = (0, types_1.createStandardResponse)('update-label', `Label "${label.title}" updated successfully`, { label }, { affectedFields: Object.keys(updates).filter(key => typeof key === 'string') });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                            },
                        ],
                    };
                }
                case 'delete': {
                    if (args.id === undefined) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Label ID is required');
                    }
                    (0, validation_1.validateAndConvertId)(args.id, 'id');
                    const result = await client.labels.deleteLabel(args.id);
                    const response = (0, types_1.createStandardResponse)('delete-label', `Label deleted successfully`, {
                        result,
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
                default:
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Invalid subcommand: ${String(subcommand)}`);
            }
        }
        catch (error) {
            throw (0, error_handler_1.wrapToolError)(error, 'vikunja_labels', `${subcommand} label`, args.id);
        }
    });
}
//# sourceMappingURL=labels.js.map