#!/usr/bin/env node
"use strict";
/**
 * Vikunja MCP Server
 * Main entry point for the Model Context Protocol server
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearGlobalClientFactory = exports.getClientFromContext = exports.createErrorResponse = exports.createStandardResponse = exports.validateTaskCountLimit = exports.parseFilterString = exports.handleStatusCodeError = exports.handleFetchError = exports.transformApiError = exports.RETRY_CONFIG = exports.withRetry = exports.isAuthenticationError = exports.logger = exports.ErrorCode = exports.MCPError = exports.factoryInitializationPromise = void 0;
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const dotenv_1 = __importDefault(require("dotenv"));
const AuthManager_1 = require("./auth/AuthManager");
const tools_1 = require("./tools");
const logger_1 = require("./utils/logger");
const security_1 = require("./utils/security");
const client_1 = require("./client");
dotenv_1.default.config({ quiet: true });
const server = new mcp_js_1.McpServer({
    name: 'vikunja-mcp',
    version: '0.2.0',
});
const authManager = new AuthManager_1.AuthManager();
let clientFactory = null;
async function initializeFactory() {
    try {
        clientFactory = await (0, client_1.createVikunjaClientFactory)(authManager);
        if (clientFactory) {
            await (0, client_1.setGlobalClientFactory)(clientFactory);
        }
    }
    catch (error) {
        logger_1.logger.warn('Failed to initialize client factory during startup:', error);
        // Factory will be initialized on first authentication
    }
}
// Initialize factory during module load for both production and test environments
// This ensures the factory is available for tests
exports.factoryInitializationPromise = initializeFactory()
    .then(() => {
    try {
        if (clientFactory) {
            (0, tools_1.registerTools)(server, authManager, clientFactory);
        }
        else {
            (0, tools_1.registerTools)(server, authManager, undefined);
        }
    }
    catch (error) {
        logger_1.logger.error('Failed to initialize:', error);
        // Fall back to legacy registration for backwards compatibility
        (0, tools_1.registerTools)(server, authManager, undefined);
    }
})
    .catch((error) => {
    logger_1.logger.warn('Failed to initialize client factory during module load:', error);
    (0, tools_1.registerTools)(server, authManager, undefined);
});
if (process.env.VIKUNJA_URL && process.env.VIKUNJA_API_TOKEN) {
    const connectionMessage = (0, security_1.createSecureConnectionMessage)(process.env.VIKUNJA_URL, process.env.VIKUNJA_API_TOKEN);
    logger_1.logger.info(`Auto-authenticating: ${connectionMessage}`);
    authManager.connect(process.env.VIKUNJA_URL, process.env.VIKUNJA_API_TOKEN);
    const detectedAuthType = authManager.getAuthType();
    logger_1.logger.info(`Using detected auth type: ${detectedAuthType}`);
}
async function main() {
    await exports.factoryInitializationPromise;
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    logger_1.logger.info('Vikunja MCP server started');
    const config = (0, security_1.createSecureLogConfig)({
        mode: process.env.MCP_MODE,
        debug: process.env.DEBUG,
        hasAuth: !!process.env.VIKUNJA_URL && !!process.env.VIKUNJA_API_TOKEN,
        url: process.env.VIKUNJA_URL,
        token: process.env.VIKUNJA_API_TOKEN,
    });
    logger_1.logger.debug('Configuration loaded', config);
}
// Only start the server if not in test environment
if (process.env.NODE_ENV !== 'test' && !process.env.JEST_WORKER_ID) {
    main().catch((error) => {
        logger_1.logger.error('Failed to start server:', error);
        process.exit(1);
    });
}
// Essential exports only - eliminated 80+ lines of unnecessary barrel exports
// Use direct imports instead of centralized re-exports for better tree-shaking
// Core types that are commonly imported by external code
var errors_1 = require("./types/errors");
Object.defineProperty(exports, "MCPError", { enumerable: true, get: function () { return errors_1.MCPError; } });
Object.defineProperty(exports, "ErrorCode", { enumerable: true, get: function () { return errors_1.ErrorCode; } });
// Core utilities that are widely used across the codebase
var logger_2 = require("./utils/logger");
Object.defineProperty(exports, "logger", { enumerable: true, get: function () { return logger_2.logger; } });
var auth_error_handler_1 = require("./utils/auth-error-handler");
Object.defineProperty(exports, "isAuthenticationError", { enumerable: true, get: function () { return auth_error_handler_1.isAuthenticationError; } });
var retry_1 = require("./utils/retry");
Object.defineProperty(exports, "withRetry", { enumerable: true, get: function () { return retry_1.withRetry; } });
Object.defineProperty(exports, "RETRY_CONFIG", { enumerable: true, get: function () { return retry_1.RETRY_CONFIG; } });
var error_handler_1 = require("./utils/error-handler");
Object.defineProperty(exports, "transformApiError", { enumerable: true, get: function () { return error_handler_1.transformApiError; } });
Object.defineProperty(exports, "handleFetchError", { enumerable: true, get: function () { return error_handler_1.handleFetchError; } });
Object.defineProperty(exports, "handleStatusCodeError", { enumerable: true, get: function () { return error_handler_1.handleStatusCodeError; } });
var filters_1 = require("./utils/filters");
Object.defineProperty(exports, "parseFilterString", { enumerable: true, get: function () { return filters_1.parseFilterString; } });
var memory_1 = require("./utils/memory");
Object.defineProperty(exports, "validateTaskCountLimit", { enumerable: true, get: function () { return memory_1.validateTaskCountLimit; } });
var response_factory_1 = require("./utils/response-factory");
Object.defineProperty(exports, "createStandardResponse", { enumerable: true, get: function () { return response_factory_1.createStandardResponse; } });
Object.defineProperty(exports, "createErrorResponse", { enumerable: true, get: function () { return response_factory_1.createAorpErrorResponse; } });
// Client utilities for external usage
var client_2 = require("./client");
Object.defineProperty(exports, "getClientFromContext", { enumerable: true, get: function () { return client_2.getClientFromContext; } });
Object.defineProperty(exports, "clearGlobalClientFactory", { enumerable: true, get: function () { return client_2.clearGlobalClientFactory; } });
//# sourceMappingURL=index.js.map