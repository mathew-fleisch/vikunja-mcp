"use strict";
/**
 * Centralized Configuration Manager
 * Replaces scattered process.env usage with type-safe configuration management
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConfiguration = exports.ConfigurationManager = void 0;
const zod_1 = require("zod");
const types_1 = require("./types");
const logger_1 = require("../utils/logger");
const ENVIRONMENT_PROFILES = {
    [types_1.Environment.DEVELOPMENT]: {
        logging: {
            level: 'debug',
            environment: types_1.Environment.DEVELOPMENT,
        },
        // AORP is always enabled - no feature flags needed
    },
    [types_1.Environment.TEST]: {
        logging: {
            level: 'error',
            environment: types_1.Environment.TEST,
        },
        // AORP is always enabled - no feature flags needed
    },
    [types_1.Environment.PRODUCTION]: {
        logging: {
            level: 'info',
            environment: types_1.Environment.PRODUCTION,
        },
        // AORP is always enabled - no feature flags needed
    },
};
/**
 * Centralized Configuration Manager
 */
class ConfigurationManager {
    static instance = null;
    config = null;
    loadOptions;
    constructor(options = {}) {
        this.loadOptions = {
            strict: false,
            prefix: 'VIKUNJA_MCP',
            ...options,
        };
    }
    /**
     * Get singleton instance of ConfigurationManager
     */
    static getInstance(options) {
        if (!ConfigurationManager.instance) {
            ConfigurationManager.instance = new ConfigurationManager(options);
        }
        return ConfigurationManager.instance;
    }
    /**
     * Reset singleton instance (for testing)
     */
    static reset() {
        ConfigurationManager.instance = null;
    }
    /**
     * Load and validate configuration from multiple sources
     */
    loadConfiguration() {
        if (this.config) {
            return this.config;
        }
        try {
            // 1. Detect environment
            const environment = this.detectEnvironment();
            // 2. Load base configuration from environment profile
            const profileConfig = ENVIRONMENT_PROFILES[environment] || {};
            // 3. Load configuration from environment variables
            const envConfig = this.loadFromEnvironmentVariables();
            // 4. Load configuration from additional sources
            const sourceConfig = this.loadOptions.sources || {};
            // 5. Merge configurations using deep merge (sources override env vars, env vars override profile)
            const rawConfig = this.deepMerge({ environment }, profileConfig, envConfig, sourceConfig);
            // 6. Validate and transform configuration
            this.config = this.validateConfiguration(rawConfig);
            // 7. Log configuration summary (without sensitive values)
            this.logConfigurationSummary();
            return this.config;
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                throw new types_1.ConfigurationError('validation', `Configuration validation failed: ${error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')}`);
            }
            throw error;
        }
    }
    /**
     * Get current configuration (load if not already loaded)
     */
    async getConfiguration() {
        if (!this.config) {
            return Promise.resolve(this.loadConfiguration());
        }
        return this.config;
    }
    /**
     * Get specific configuration section
     */
    async getAuthConfig() {
        const config = await this.getConfiguration();
        return config.auth;
    }
    async getLoggingConfig() {
        const config = await this.getConfiguration();
        return config.logging;
    }
    async getRateLimitConfig() {
        const config = await this.getConfiguration();
        return config.rateLimiting;
    }
    /**
     * Check if a feature is enabled
     * AORP architecture has specific features always enabled or disabled
     */
    isFeatureEnabled(featureName) {
        // AORP has fixed feature configuration for operational resilience
        const enabledFeatures = new Set([
            'enableServerSideFiltering', // Always enabled for performance
        ]);
        const disabledFeatures = new Set([
            'enableAdvancedMetrics', // Disabled for operational simplicity
        ]);
        if (enabledFeatures.has(featureName)) {
            return true;
        }
        if (disabledFeatures.has(featureName)) {
            return false;
        }
        // Default to false for unknown features
        return false;
    }
    // AORP is always enabled - no feature flags needed
    /**
     * Detect current environment
     */
    detectEnvironment() {
        if (this.loadOptions.environment) {
            return this.loadOptions.environment;
        }
        const nodeEnv = process.env.NODE_ENV?.toLowerCase();
        const jestWorker = process.env.JEST_WORKER_ID;
        if (jestWorker || nodeEnv === 'test') {
            return types_1.Environment.TEST;
        }
        if (nodeEnv === 'production') {
            return types_1.Environment.PRODUCTION;
        }
        return types_1.Environment.DEVELOPMENT;
    }
    /**
     * Load configuration from environment variables
     */
    loadFromEnvironmentVariables() {
        // AORP requires direct configuration - no backward compatibility
        return {};
    }
    /**
     * Deep merge multiple configuration objects
     */
    deepMerge(...objects) {
        const result = {};
        for (const obj of objects) {
            if (!obj || typeof obj !== 'object')
                continue;
            for (const key in obj) {
                if (Object.prototype.hasOwnProperty.call(obj, key)) {
                    if (result[key] &&
                        typeof result[key] === 'object' &&
                        typeof obj[key] === 'object' &&
                        !Array.isArray(result[key]) &&
                        !Array.isArray(obj[key])) {
                        result[key] = this.deepMerge(result[key], obj[key]);
                    }
                    else {
                        result[key] = obj[key];
                    }
                }
            }
        }
        return result;
    }
    /**
     * Validate configuration using Zod schema
     */
    validateConfiguration(rawConfig) {
        try {
            return types_1.ApplicationConfigSchema.parse(rawConfig);
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                // Provide detailed validation errors
                const errors = error.errors.map(err => ({
                    path: err.path.join('.'),
                    message: err.message,
                    received: 'received' in err ? err.received : 'unknown',
                    expected: 'expected' in err ? err.expected : 'unknown',
                }));
                throw new types_1.ConfigurationError('validation', `Configuration validation failed:\n${errors.map(e => `  - ${e.path}: ${e.message}`).join('\n')}`, { errors, rawConfig });
            }
            throw error;
        }
    }
    /**
     * Log configuration summary without sensitive values
     */
    logConfigurationSummary() {
        if (!this.config)
            return;
        const summary = {
            environment: this.config.environment,
            auth: {
                hasUrl: !!this.config.auth.vikunjaUrl,
                hasToken: !!this.config.auth.vikunjaToken,
                mcpMode: this.config.auth.mcpMode,
            },
            logging: this.config.logging,
            rateLimiting: {
                // AORP requires rate limiting to always be enabled
                profiles: {
                    default: this.config.rateLimiting.default.requestsPerMinute,
                    expensive: this.config.rateLimiting.expensive.requestsPerMinute,
                    bulk: this.config.rateLimiting.bulk.requestsPerMinute,
                    export: this.config.rateLimiting.export.requestsPerMinute,
                },
            },
            // AORP is always enabled - no feature flags needed
        };
        logger_1.logger.info('Configuration loaded successfully', summary);
    }
}
exports.ConfigurationManager = ConfigurationManager;
// Export singleton instance getter
const getConfiguration = () => ConfigurationManager.getInstance().getConfiguration();
exports.getConfiguration = getConfiguration;
// AORP is always enabled - no feature flag exports needed
//# sourceMappingURL=ConfigurationManager.js.map