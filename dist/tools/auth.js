"use strict";
/**
 * Authentication Tool
 * Handles authentication operations for Vikunja
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAuthTool = registerAuthTool;
const zod_1 = require("zod");
const errors_1 = require("../types/errors");
const client_1 = require("../client");
const logger_1 = require("../utils/logger");
const direct_middleware_1 = require("../middleware/direct-middleware");
const security_1 = require("../utils/security");
const error_handler_1 = require("../utils/error-handler");
const response_factory_1 = require("../utils/response-factory");
const simple_response_1 = require("../utils/simple-response");
function registerAuthTool(server, authManager, _clientFactory) {
    server.tool('vikunja_auth', 'Manage authentication with Vikunja API (connect, status, refresh, disconnect)', {
        subcommand: zod_1.z.enum(['connect', 'status', 'refresh', 'disconnect']),
        apiUrl: zod_1.z.string().url().optional(),
        apiToken: zod_1.z.string().optional(),
    }, (0, direct_middleware_1.applyRateLimiting)('vikunja_auth', async (args) => {
        try {
            switch (args.subcommand) {
                case 'connect': {
                    if (!args.apiUrl || !args.apiToken) {
                        throw new errors_1.MCPError(errors_1.ErrorCode.VALIDATION_ERROR, 'apiUrl and apiToken are required for connect');
                    }
                    const secureMessage = (0, security_1.createSecureConnectionMessage)(args.apiUrl, args.apiToken);
                    logger_1.logger.debug('Auth connect attempt: %s', secureMessage);
                    // Check if already authenticated
                    const currentStatus = authManager.getStatus();
                    if (currentStatus.authenticated && currentStatus.apiUrl === args.apiUrl) {
                        const response = (0, response_factory_1.createStandardResponse)('auth-connect', 'Already connected to Vikunja', { authenticated: true }, { apiUrl: args.apiUrl });
                        return {
                            content: (0, simple_response_1.formatMcpResponse)(response),
                        };
                    }
                    // Auto-detect auth type will be handled by AuthManager
                    logger_1.logger.info('Attempting to connect to Vikunja');
                    authManager.connect(args.apiUrl, args.apiToken);
                    const detectedAuthType = authManager.getAuthType();
                    logger_1.logger.info('Successfully connected to Vikunja - authType: %s', detectedAuthType);
                    const response = (0, response_factory_1.createStandardResponse)('auth-connect', 'Successfully connected to Vikunja', { authenticated: true }, { apiUrl: args.apiUrl, authType: authManager.getAuthType() });
                    return {
                        content: (0, simple_response_1.formatMcpResponse)(response),
                    };
                }
                case 'status': {
                    const status = authManager.getStatus();
                    const response = (0, response_factory_1.createStandardResponse)('auth-status', status.authenticated ? 'Authentication status retrieved' : 'Not authenticated', status, status.authenticated ? { apiUrl: status.apiUrl } : undefined);
                    return {
                        content: (0, simple_response_1.formatMcpResponse)(response),
                    };
                }
                case 'refresh': {
                    // For now, tokens don't expire
                    const response = (0, response_factory_1.createStandardResponse)('auth-refresh', 'Token refresh not required - tokens do not expire', { refreshed: false }, { reason: 'Tokens do not expire' });
                    return {
                        content: (0, simple_response_1.formatMcpResponse)(response),
                    };
                }
                case 'disconnect': {
                    authManager.disconnect();
                    await (0, client_1.clearGlobalClientFactory)();
                    const response = (0, response_factory_1.createStandardResponse)('auth-disconnect', 'Successfully disconnected from Vikunja', { authenticated: false }, { previouslyConnected: true });
                    return {
                        content: (0, simple_response_1.formatMcpResponse)(response),
                    };
                }
                default:
                    throw new errors_1.MCPError(errors_1.ErrorCode.VALIDATION_ERROR, `Unknown subcommand: ${args.subcommand}`);
            }
        }
        catch (error) {
            throw (0, error_handler_1.wrapAuthError)(error, args.subcommand);
        }
    }));
}
//# sourceMappingURL=auth.js.map