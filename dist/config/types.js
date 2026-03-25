"use strict";
/**
 * Configuration Types and Schemas
 * Centralized configuration management for the Vikunja MCP server
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigurationError = exports.ApplicationConfigSchema = exports.RateLimitConfigSchema = exports.LoggingConfigSchema = exports.AuthConfigSchema = exports.Environment = void 0;
const zod_1 = require("zod");
// Environment type for configuration profiles
var Environment;
(function (Environment) {
    Environment["DEVELOPMENT"] = "development";
    Environment["TEST"] = "test";
    Environment["PRODUCTION"] = "production";
})(Environment || (exports.Environment = Environment = {}));
// Authentication Configuration Schema
exports.AuthConfigSchema = zod_1.z.object({
    vikunjaUrl: zod_1.z.string().url().optional(),
    vikunjaToken: zod_1.z.string().optional(),
    mcpMode: zod_1.z.string().optional(),
});
// Logging Configuration Schema - AORP requires comprehensive logging
exports.LoggingConfigSchema = zod_1.z.object({
    // AORP requires comprehensive logging for operational monitoring and resilience
    level: zod_1.z.enum(['error', 'warn', 'info', 'debug']).default('info'),
    // AORP always requires debug information for resilience - no configuration option
    environment: zod_1.z.nativeEnum(Environment).default(Environment.DEVELOPMENT),
});
// Individual rate limit settings schema
const RateLimitSettingsSchema = zod_1.z.object({
    requestsPerMinute: zod_1.z.number().int().positive().default(60),
    requestsPerHour: zod_1.z.number().int().positive().default(1000),
    maxRequestSize: zod_1.z.number().int().positive().default(1048576), // 1MB
    maxResponseSize: zod_1.z.number().int().positive().default(10485760), // 10MB
    executionTimeout: zod_1.z.number().int().positive().default(30000), // 30 seconds
});
// Rate Limiting Configuration Schema - AORP always enabled
exports.RateLimitConfigSchema = zod_1.z.object({
    // AORP requires rate limiting to be always enabled for operational resilience
    // Default tool limits
    default: RateLimitSettingsSchema.default({
        requestsPerMinute: 60,
        requestsPerHour: 1000,
        maxRequestSize: 1048576,
        maxResponseSize: 10485760,
        executionTimeout: 30000,
    }),
    // Expensive tool limits
    expensive: RateLimitSettingsSchema.default({
        requestsPerMinute: 10,
        requestsPerHour: 100,
        maxRequestSize: 2097152,
        maxResponseSize: 52428800,
        executionTimeout: 120000,
    }),
    // Bulk operation limits
    bulk: RateLimitSettingsSchema.default({
        requestsPerMinute: 5,
        requestsPerHour: 50,
        maxRequestSize: 5242880,
        maxResponseSize: 104857600,
        executionTimeout: 300000,
    }),
    // Export operation limits
    export: RateLimitSettingsSchema.default({
        requestsPerMinute: 2,
        requestsPerHour: 10,
        maxRequestSize: 1048576,
        maxResponseSize: 1073741824,
        executionTimeout: 600000,
    }),
});
// Complete Application Configuration Schema
exports.ApplicationConfigSchema = zod_1.z.object({
    environment: zod_1.z.nativeEnum(Environment).default(Environment.DEVELOPMENT),
    auth: exports.AuthConfigSchema.default({}),
    logging: exports.LoggingConfigSchema.default({}),
    rateLimiting: exports.RateLimitConfigSchema.default({}),
    // AORP is always enabled - no feature flags needed
});
// Configuration Validation Error
class ConfigurationError extends Error {
    field;
    value;
    constructor(field, message, value) {
        super(`Configuration error in ${field}: ${message}`);
        this.field = field;
        this.value = value;
        this.name = 'ConfigurationError';
    }
}
exports.ConfigurationError = ConfigurationError;
//# sourceMappingURL=types.js.map