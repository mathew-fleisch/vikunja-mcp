/**
 * Centralized Configuration Manager
 * Replaces scattered process.env usage with type-safe configuration management
 */
import type { ApplicationConfig, ConfigLoadOptions, AuthConfig, LoggingConfig, RateLimitConfig } from './types';
/**
 * Centralized Configuration Manager
 */
export declare class ConfigurationManager {
    private static instance;
    private config;
    private readonly loadOptions;
    private constructor();
    /**
     * Get singleton instance of ConfigurationManager
     */
    static getInstance(options?: ConfigLoadOptions): ConfigurationManager;
    /**
     * Reset singleton instance (for testing)
     */
    static reset(): void;
    /**
     * Load and validate configuration from multiple sources
     */
    loadConfiguration(): ApplicationConfig;
    /**
     * Get current configuration (load if not already loaded)
     */
    getConfiguration(): Promise<ApplicationConfig>;
    /**
     * Get specific configuration section
     */
    getAuthConfig(): Promise<AuthConfig>;
    getLoggingConfig(): Promise<LoggingConfig>;
    getRateLimitConfig(): Promise<RateLimitConfig>;
    /**
     * Check if a feature is enabled
     * AORP architecture has specific features always enabled or disabled
     */
    isFeatureEnabled(featureName: string): boolean;
    /**
     * Detect current environment
     */
    private detectEnvironment;
    /**
     * Load configuration from environment variables
     */
    private loadFromEnvironmentVariables;
    /**
     * Deep merge multiple configuration objects
     */
    private deepMerge;
    /**
     * Validate configuration using Zod schema
     */
    private validateConfiguration;
    /**
     * Log configuration summary without sensitive values
     */
    private logConfigurationSummary;
}
export declare const getConfiguration: () => Promise<ApplicationConfig>;
//# sourceMappingURL=ConfigurationManager.d.ts.map