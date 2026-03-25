"use strict";
/**
 * Teams Tool
 * Handles team operations for Vikunja
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTeamsTool = registerTeamsTool;
const zod_1 = require("zod");
const types_1 = require("../types");
const client_1 = require("../client");
const error_handler_1 = require("../utils/error-handler");
const validation_1 = require("../utils/validation");
const response_factory_1 = require("../utils/response-factory");
// Use shared validateAndConvertId from utils/validation
function registerTeamsTool(server, authManager, _clientFactory) {
    server.tool('vikunja_teams', 'Manage teams and team memberships for collaborative project management', {
        // List all teams
        subcommand: zod_1.z.enum(['list', 'create', 'get', 'update', 'delete', 'members']),
        // List parameters
        page: zod_1.z.number().positive().optional(),
        perPage: zod_1.z.number().positive().max(100).optional(),
        search: zod_1.z.string().optional(),
        // Team fields for create/update
        id: zod_1.z.string().optional(),
        name: zod_1.z.string().optional(),
        description: zod_1.z.string().optional(),
        // Member operations
        memberSubcommand: zod_1.z.enum(['list', 'add', 'remove', 'update']).optional(),
        userId: zod_1.z.string().optional(),
        admin: zod_1.z.boolean().optional(),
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
                    if (args.page !== undefined)
                        params.page = args.page;
                    if (args.perPage !== undefined)
                        params.per_page = args.perPage;
                    if (args.search !== undefined)
                        params.s = args.search;
                    const teams = await client.teams.getTeams(params);
                    const response = (0, types_1.createStandardResponse)('list-teams', `Retrieved ${teams.length} team${teams.length !== 1 ? 's' : ''}`, { teams }, { count: teams.length, params });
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
                    if (!args.name) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Team name is required');
                    }
                    const teamData = {
                        name: args.name,
                    };
                    if (args.description !== undefined) {
                        teamData.description = args.description;
                    }
                    const team = await client.teams.createTeam(teamData);
                    const response = (0, types_1.createStandardResponse)('create-team', `Team "${team.name}" created successfully`, { team }, { affectedFields: Object.keys(teamData).filter(key => typeof key === 'string') });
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
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Team ID is required');
                    }
                    const teamId = (0, validation_1.validateAndConvertId)(args.id, 'id');
                    const session = authManager.getSession();
                    // Make direct API call to get team
                    const response = await fetch(`${session.apiUrl}/teams/${teamId}`, {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${session.apiToken}`,
                            'Content-Type': 'application/json',
                        },
                    });
                    if (!response.ok) {
                        const errorText = await response.text();
                        throw (0, error_handler_1.handleStatusCodeError)({ statusCode: response.status, message: errorText }, 'get team', teamId, `Failed to get team ${teamId}: ${errorText}`);
                    }
                    const team = (await response.json());
                    const standardResponse = (0, types_1.createStandardResponse)('get-team', `Retrieved team "${team.name}"`, { team }, { teamId });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(standardResponse),
                            },
                        ],
                    };
                }
                case 'update': {
                    if (args.id === undefined) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Team ID is required');
                    }
                    const teamId = (0, validation_1.validateAndConvertId)(args.id, 'id');
                    if (!args.name && !args.description) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'At least one field to update is required');
                    }
                    const session = authManager.getSession();
                    const updateData = {};
                    if (args.name !== undefined)
                        updateData.name = args.name;
                    if (args.description !== undefined)
                        updateData.description = args.description;
                    // Make direct API call to update team
                    const response = await fetch(`${session.apiUrl}/teams/${teamId}`, {
                        method: 'PUT',
                        headers: {
                            Authorization: `Bearer ${session.apiToken}`,
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(updateData),
                    });
                    if (!response.ok) {
                        const errorText = await response.text();
                        throw (0, error_handler_1.handleStatusCodeError)({ statusCode: response.status, message: errorText }, 'update team', teamId, `Failed to update team ${teamId}: ${errorText}`);
                    }
                    const team = (await response.json());
                    const standardResponse = (0, types_1.createStandardResponse)('update-team', `Team "${team.name}" updated successfully`, { team }, { teamId, affectedFields: Object.keys(updateData) });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(standardResponse),
                            },
                        ],
                    };
                }
                case 'delete': {
                    if (args.id === undefined) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Team ID is required');
                    }
                    const teamId = (0, validation_1.validateAndConvertId)(args.id, 'id');
                    // Check if deleteTeam method exists and is a function
                    if (!client.teams.deleteTeam || typeof client.teams.deleteTeam !== 'function') {
                        // Fallback: Make direct API call if method doesn't exist
                        const session = authManager.getSession();
                        const response = await fetch(`${session.apiUrl}/teams/${teamId}`, {
                            method: 'DELETE',
                            headers: {
                                Authorization: `Bearer ${session.apiToken}`,
                                'Content-Type': 'application/json',
                            },
                        });
                        if (!response.ok) {
                            const errorText = await response.text();
                            throw (0, error_handler_1.handleStatusCodeError)({ statusCode: response.status, message: errorText }, 'leave team', teamId, `Failed to leave team ${teamId}: ${errorText}`);
                        }
                        const result = (await response.json());
                        const standardResponse = (0, types_1.createStandardResponse)('delete-team', `Team deleted successfully`, { message: result.message }, { teamId });
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: (0, response_factory_1.formatAorpAsMarkdown)(standardResponse),
                                },
                            ],
                        };
                    }
                    // Use the existing method if available
                    const result = await client.teams.deleteTeam(teamId);
                    const response = (0, types_1.createStandardResponse)('delete-team', `Team deleted successfully`, { message: result.message }, { teamId });
                    return {
                        content: [
                            {
                                type: 'text',
                                text: (0, response_factory_1.formatAorpAsMarkdown)(response),
                            },
                        ],
                    };
                }
                case 'members': {
                    if (args.id === undefined) {
                        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Team ID is required');
                    }
                    const teamId = (0, validation_1.validateAndConvertId)(args.id, 'id');
                    const session = authManager.getSession();
                    const memberSubcommand = args.memberSubcommand || 'list';
                    switch (memberSubcommand) {
                        case 'list': {
                            // Make direct API call to list team members
                            const response = await fetch(`${session.apiUrl}/teams/${teamId}/members`, {
                                method: 'GET',
                                headers: {
                                    Authorization: `Bearer ${session.apiToken}`,
                                    'Content-Type': 'application/json',
                                },
                            });
                            if (!response.ok) {
                                const errorText = await response.text();
                                throw (0, error_handler_1.handleStatusCodeError)({ statusCode: response.status, message: errorText }, 'list team members', teamId, `Failed to list members for team ${teamId}: ${errorText}`);
                            }
                            const members = await response.json();
                            const standardResponse = (0, types_1.createStandardResponse)('list-team-members', `Retrieved ${Array.isArray(members) ? members.length : 1} member${(!Array.isArray(members) || members.length !== 1) ? 's' : ''}`, { members: Array.isArray(members) ? members : [members] }, { teamId, count: Array.isArray(members) ? members.length : 1 });
                            return {
                                content: [
                                    {
                                        type: 'text',
                                        text: (0, response_factory_1.formatAorpAsMarkdown)(standardResponse),
                                    },
                                ],
                            };
                        }
                        case 'add': {
                            if (args.userId === undefined) {
                                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'User ID is required');
                            }
                            const userId = (0, validation_1.validateAndConvertId)(args.userId, 'userId');
                            // Make direct API call to add member to team
                            const memberData = {
                                username: String(userId),
                            };
                            if (args.admin !== undefined)
                                memberData.admin = args.admin;
                            const response = await fetch(`${session.apiUrl}/teams/${teamId}/members`, {
                                method: 'PUT',
                                headers: {
                                    Authorization: `Bearer ${session.apiToken}`,
                                    'Content-Type': 'application/json',
                                },
                                body: JSON.stringify(memberData),
                            });
                            if (!response.ok) {
                                const errorText = await response.text();
                                throw (0, error_handler_1.handleStatusCodeError)({ statusCode: response.status, message: errorText }, 'add team member', teamId, `Failed to add user ${userId} to team ${teamId}: ${errorText}`);
                            }
                            const member = await response.json();
                            const standardResponse = (0, types_1.createStandardResponse)('add-team-member', `User ${userId} added to team successfully`, { member }, { teamId, userId, admin: args.admin });
                            return {
                                content: [
                                    {
                                        type: 'text',
                                        text: (0, response_factory_1.formatAorpAsMarkdown)(standardResponse),
                                    },
                                ],
                            };
                        }
                        case 'remove': {
                            if (args.userId === undefined) {
                                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'User ID is required');
                            }
                            const userId = (0, validation_1.validateAndConvertId)(args.userId, 'userId');
                            // Make direct API call to remove member from team
                            const response = await fetch(`${session.apiUrl}/teams/${teamId}/members/${userId}`, {
                                method: 'DELETE',
                                headers: {
                                    Authorization: `Bearer ${session.apiToken}`,
                                    'Content-Type': 'application/json',
                                },
                            });
                            if (!response.ok) {
                                const errorText = await response.text();
                                throw (0, error_handler_1.handleStatusCodeError)({ statusCode: response.status, message: errorText }, 'remove team member', teamId, `Failed to remove user ${userId} from team ${teamId}: ${errorText}`);
                            }
                            const result = await response.json();
                            const standardResponse = (0, types_1.createStandardResponse)('remove-team-member', `User ${userId} removed from team successfully`, { message: result }, { teamId, userId });
                            return {
                                content: [
                                    {
                                        type: 'text',
                                        text: (0, response_factory_1.formatAorpAsMarkdown)(standardResponse),
                                    },
                                ],
                            };
                        }
                        case 'update': {
                            if (args.userId === undefined) {
                                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'User ID is required');
                            }
                            if (args.admin === undefined) {
                                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Admin flag is required for updating member');
                            }
                            const userId = (0, validation_1.validateAndConvertId)(args.userId, 'userId');
                            // Make direct API call to update member (using PUT with updated admin flag)
                            const memberData = {
                                username: String(userId),
                                admin: args.admin,
                            };
                            const response = await fetch(`${session.apiUrl}/teams/${teamId}/members/${userId}`, {
                                method: 'POST',
                                headers: {
                                    Authorization: `Bearer ${session.apiToken}`,
                                    'Content-Type': 'application/json',
                                },
                                body: JSON.stringify(memberData),
                            });
                            if (!response.ok) {
                                const errorText = await response.text();
                                throw (0, error_handler_1.handleStatusCodeError)({ statusCode: response.status, message: errorText }, 'update team member', teamId, `Failed to update user ${userId} in team ${teamId}: ${errorText}`);
                            }
                            const member = await response.json();
                            const standardResponse = (0, types_1.createStandardResponse)('update-team-member', `User ${userId} updated in team successfully`, { member }, { teamId, userId, admin: args.admin });
                            return {
                                content: [
                                    {
                                        type: 'text',
                                        text: (0, response_factory_1.formatAorpAsMarkdown)(standardResponse),
                                    },
                                ],
                            };
                        }
                        default:
                            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Invalid member subcommand: ${String(memberSubcommand)}`);
                    }
                }
                default:
                    throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Invalid subcommand: ${String(subcommand)}`);
            }
        }
        catch (error) {
            throw (0, error_handler_1.wrapToolError)(error, 'vikunja_teams', `${subcommand} team`, args.id);
        }
    });
}
//# sourceMappingURL=teams.js.map