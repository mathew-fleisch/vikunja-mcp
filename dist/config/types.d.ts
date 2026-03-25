/**
 * Configuration Types and Schemas
 * Centralized configuration management for the Vikunja MCP server
 */
import { z } from 'zod';
export declare enum Environment {
    DEVELOPMENT = "development",
    TEST = "test",
    PRODUCTION = "production"
}
export declare const AuthConfigSchema: z.ZodObject<{
    vikunjaUrl: z.ZodOptional<z.ZodString>;
    vikunjaToken: z.ZodOptional<z.ZodString>;
    mcpMode: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    vikunjaUrl?: string | undefined;
    vikunjaToken?: string | undefined;
    mcpMode?: string | undefined;
}, {
    vikunjaUrl?: string | undefined;
    vikunjaToken?: string | undefined;
    mcpMode?: string | undefined;
}>;
export type AuthConfig = z.infer<typeof AuthConfigSchema>;
export declare const LoggingConfigSchema: z.ZodObject<{
    level: z.ZodDefault<z.ZodEnum<["error", "warn", "info", "debug"]>>;
    environment: z.ZodDefault<z.ZodNativeEnum<typeof Environment>>;
}, "strip", z.ZodTypeAny, {
    level: "error" | "debug" | "warn" | "info";
    environment: Environment;
}, {
    level?: "error" | "debug" | "warn" | "info" | undefined;
    environment?: Environment | undefined;
}>;
export type LoggingConfig = z.infer<typeof LoggingConfigSchema>;
export declare const RateLimitConfigSchema: z.ZodObject<{
    default: z.ZodDefault<z.ZodObject<{
        requestsPerMinute: z.ZodDefault<z.ZodNumber>;
        requestsPerHour: z.ZodDefault<z.ZodNumber>;
        maxRequestSize: z.ZodDefault<z.ZodNumber>;
        maxResponseSize: z.ZodDefault<z.ZodNumber>;
        executionTimeout: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        maxRequestSize: number;
        maxResponseSize: number;
        requestsPerMinute: number;
        requestsPerHour: number;
        executionTimeout: number;
    }, {
        maxRequestSize?: number | undefined;
        maxResponseSize?: number | undefined;
        requestsPerMinute?: number | undefined;
        requestsPerHour?: number | undefined;
        executionTimeout?: number | undefined;
    }>>;
    expensive: z.ZodDefault<z.ZodObject<{
        requestsPerMinute: z.ZodDefault<z.ZodNumber>;
        requestsPerHour: z.ZodDefault<z.ZodNumber>;
        maxRequestSize: z.ZodDefault<z.ZodNumber>;
        maxResponseSize: z.ZodDefault<z.ZodNumber>;
        executionTimeout: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        maxRequestSize: number;
        maxResponseSize: number;
        requestsPerMinute: number;
        requestsPerHour: number;
        executionTimeout: number;
    }, {
        maxRequestSize?: number | undefined;
        maxResponseSize?: number | undefined;
        requestsPerMinute?: number | undefined;
        requestsPerHour?: number | undefined;
        executionTimeout?: number | undefined;
    }>>;
    bulk: z.ZodDefault<z.ZodObject<{
        requestsPerMinute: z.ZodDefault<z.ZodNumber>;
        requestsPerHour: z.ZodDefault<z.ZodNumber>;
        maxRequestSize: z.ZodDefault<z.ZodNumber>;
        maxResponseSize: z.ZodDefault<z.ZodNumber>;
        executionTimeout: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        maxRequestSize: number;
        maxResponseSize: number;
        requestsPerMinute: number;
        requestsPerHour: number;
        executionTimeout: number;
    }, {
        maxRequestSize?: number | undefined;
        maxResponseSize?: number | undefined;
        requestsPerMinute?: number | undefined;
        requestsPerHour?: number | undefined;
        executionTimeout?: number | undefined;
    }>>;
    export: z.ZodDefault<z.ZodObject<{
        requestsPerMinute: z.ZodDefault<z.ZodNumber>;
        requestsPerHour: z.ZodDefault<z.ZodNumber>;
        maxRequestSize: z.ZodDefault<z.ZodNumber>;
        maxResponseSize: z.ZodDefault<z.ZodNumber>;
        executionTimeout: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        maxRequestSize: number;
        maxResponseSize: number;
        requestsPerMinute: number;
        requestsPerHour: number;
        executionTimeout: number;
    }, {
        maxRequestSize?: number | undefined;
        maxResponseSize?: number | undefined;
        requestsPerMinute?: number | undefined;
        requestsPerHour?: number | undefined;
        executionTimeout?: number | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    default: {
        maxRequestSize: number;
        maxResponseSize: number;
        requestsPerMinute: number;
        requestsPerHour: number;
        executionTimeout: number;
    };
    expensive: {
        maxRequestSize: number;
        maxResponseSize: number;
        requestsPerMinute: number;
        requestsPerHour: number;
        executionTimeout: number;
    };
    bulk: {
        maxRequestSize: number;
        maxResponseSize: number;
        requestsPerMinute: number;
        requestsPerHour: number;
        executionTimeout: number;
    };
    export: {
        maxRequestSize: number;
        maxResponseSize: number;
        requestsPerMinute: number;
        requestsPerHour: number;
        executionTimeout: number;
    };
}, {
    default?: {
        maxRequestSize?: number | undefined;
        maxResponseSize?: number | undefined;
        requestsPerMinute?: number | undefined;
        requestsPerHour?: number | undefined;
        executionTimeout?: number | undefined;
    } | undefined;
    expensive?: {
        maxRequestSize?: number | undefined;
        maxResponseSize?: number | undefined;
        requestsPerMinute?: number | undefined;
        requestsPerHour?: number | undefined;
        executionTimeout?: number | undefined;
    } | undefined;
    bulk?: {
        maxRequestSize?: number | undefined;
        maxResponseSize?: number | undefined;
        requestsPerMinute?: number | undefined;
        requestsPerHour?: number | undefined;
        executionTimeout?: number | undefined;
    } | undefined;
    export?: {
        maxRequestSize?: number | undefined;
        maxResponseSize?: number | undefined;
        requestsPerMinute?: number | undefined;
        requestsPerHour?: number | undefined;
        executionTimeout?: number | undefined;
    } | undefined;
}>;
export type RateLimitConfig = z.infer<typeof RateLimitConfigSchema>;
export type FeatureFlagsConfig = Record<string, never>;
export declare const ApplicationConfigSchema: z.ZodObject<{
    environment: z.ZodDefault<z.ZodNativeEnum<typeof Environment>>;
    auth: z.ZodDefault<z.ZodObject<{
        vikunjaUrl: z.ZodOptional<z.ZodString>;
        vikunjaToken: z.ZodOptional<z.ZodString>;
        mcpMode: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        vikunjaUrl?: string | undefined;
        vikunjaToken?: string | undefined;
        mcpMode?: string | undefined;
    }, {
        vikunjaUrl?: string | undefined;
        vikunjaToken?: string | undefined;
        mcpMode?: string | undefined;
    }>>;
    logging: z.ZodDefault<z.ZodObject<{
        level: z.ZodDefault<z.ZodEnum<["error", "warn", "info", "debug"]>>;
        environment: z.ZodDefault<z.ZodNativeEnum<typeof Environment>>;
    }, "strip", z.ZodTypeAny, {
        level: "error" | "debug" | "warn" | "info";
        environment: Environment;
    }, {
        level?: "error" | "debug" | "warn" | "info" | undefined;
        environment?: Environment | undefined;
    }>>;
    rateLimiting: z.ZodDefault<z.ZodObject<{
        default: z.ZodDefault<z.ZodObject<{
            requestsPerMinute: z.ZodDefault<z.ZodNumber>;
            requestsPerHour: z.ZodDefault<z.ZodNumber>;
            maxRequestSize: z.ZodDefault<z.ZodNumber>;
            maxResponseSize: z.ZodDefault<z.ZodNumber>;
            executionTimeout: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            maxRequestSize: number;
            maxResponseSize: number;
            requestsPerMinute: number;
            requestsPerHour: number;
            executionTimeout: number;
        }, {
            maxRequestSize?: number | undefined;
            maxResponseSize?: number | undefined;
            requestsPerMinute?: number | undefined;
            requestsPerHour?: number | undefined;
            executionTimeout?: number | undefined;
        }>>;
        expensive: z.ZodDefault<z.ZodObject<{
            requestsPerMinute: z.ZodDefault<z.ZodNumber>;
            requestsPerHour: z.ZodDefault<z.ZodNumber>;
            maxRequestSize: z.ZodDefault<z.ZodNumber>;
            maxResponseSize: z.ZodDefault<z.ZodNumber>;
            executionTimeout: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            maxRequestSize: number;
            maxResponseSize: number;
            requestsPerMinute: number;
            requestsPerHour: number;
            executionTimeout: number;
        }, {
            maxRequestSize?: number | undefined;
            maxResponseSize?: number | undefined;
            requestsPerMinute?: number | undefined;
            requestsPerHour?: number | undefined;
            executionTimeout?: number | undefined;
        }>>;
        bulk: z.ZodDefault<z.ZodObject<{
            requestsPerMinute: z.ZodDefault<z.ZodNumber>;
            requestsPerHour: z.ZodDefault<z.ZodNumber>;
            maxRequestSize: z.ZodDefault<z.ZodNumber>;
            maxResponseSize: z.ZodDefault<z.ZodNumber>;
            executionTimeout: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            maxRequestSize: number;
            maxResponseSize: number;
            requestsPerMinute: number;
            requestsPerHour: number;
            executionTimeout: number;
        }, {
            maxRequestSize?: number | undefined;
            maxResponseSize?: number | undefined;
            requestsPerMinute?: number | undefined;
            requestsPerHour?: number | undefined;
            executionTimeout?: number | undefined;
        }>>;
        export: z.ZodDefault<z.ZodObject<{
            requestsPerMinute: z.ZodDefault<z.ZodNumber>;
            requestsPerHour: z.ZodDefault<z.ZodNumber>;
            maxRequestSize: z.ZodDefault<z.ZodNumber>;
            maxResponseSize: z.ZodDefault<z.ZodNumber>;
            executionTimeout: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            maxRequestSize: number;
            maxResponseSize: number;
            requestsPerMinute: number;
            requestsPerHour: number;
            executionTimeout: number;
        }, {
            maxRequestSize?: number | undefined;
            maxResponseSize?: number | undefined;
            requestsPerMinute?: number | undefined;
            requestsPerHour?: number | undefined;
            executionTimeout?: number | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        default: {
            maxRequestSize: number;
            maxResponseSize: number;
            requestsPerMinute: number;
            requestsPerHour: number;
            executionTimeout: number;
        };
        expensive: {
            maxRequestSize: number;
            maxResponseSize: number;
            requestsPerMinute: number;
            requestsPerHour: number;
            executionTimeout: number;
        };
        bulk: {
            maxRequestSize: number;
            maxResponseSize: number;
            requestsPerMinute: number;
            requestsPerHour: number;
            executionTimeout: number;
        };
        export: {
            maxRequestSize: number;
            maxResponseSize: number;
            requestsPerMinute: number;
            requestsPerHour: number;
            executionTimeout: number;
        };
    }, {
        default?: {
            maxRequestSize?: number | undefined;
            maxResponseSize?: number | undefined;
            requestsPerMinute?: number | undefined;
            requestsPerHour?: number | undefined;
            executionTimeout?: number | undefined;
        } | undefined;
        expensive?: {
            maxRequestSize?: number | undefined;
            maxResponseSize?: number | undefined;
            requestsPerMinute?: number | undefined;
            requestsPerHour?: number | undefined;
            executionTimeout?: number | undefined;
        } | undefined;
        bulk?: {
            maxRequestSize?: number | undefined;
            maxResponseSize?: number | undefined;
            requestsPerMinute?: number | undefined;
            requestsPerHour?: number | undefined;
            executionTimeout?: number | undefined;
        } | undefined;
        export?: {
            maxRequestSize?: number | undefined;
            maxResponseSize?: number | undefined;
            requestsPerMinute?: number | undefined;
            requestsPerHour?: number | undefined;
            executionTimeout?: number | undefined;
        } | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    environment: Environment;
    auth: {
        vikunjaUrl?: string | undefined;
        vikunjaToken?: string | undefined;
        mcpMode?: string | undefined;
    };
    logging: {
        level: "error" | "debug" | "warn" | "info";
        environment: Environment;
    };
    rateLimiting: {
        default: {
            maxRequestSize: number;
            maxResponseSize: number;
            requestsPerMinute: number;
            requestsPerHour: number;
            executionTimeout: number;
        };
        expensive: {
            maxRequestSize: number;
            maxResponseSize: number;
            requestsPerMinute: number;
            requestsPerHour: number;
            executionTimeout: number;
        };
        bulk: {
            maxRequestSize: number;
            maxResponseSize: number;
            requestsPerMinute: number;
            requestsPerHour: number;
            executionTimeout: number;
        };
        export: {
            maxRequestSize: number;
            maxResponseSize: number;
            requestsPerMinute: number;
            requestsPerHour: number;
            executionTimeout: number;
        };
    };
}, {
    environment?: Environment | undefined;
    auth?: {
        vikunjaUrl?: string | undefined;
        vikunjaToken?: string | undefined;
        mcpMode?: string | undefined;
    } | undefined;
    logging?: {
        level?: "error" | "debug" | "warn" | "info" | undefined;
        environment?: Environment | undefined;
    } | undefined;
    rateLimiting?: {
        default?: {
            maxRequestSize?: number | undefined;
            maxResponseSize?: number | undefined;
            requestsPerMinute?: number | undefined;
            requestsPerHour?: number | undefined;
            executionTimeout?: number | undefined;
        } | undefined;
        expensive?: {
            maxRequestSize?: number | undefined;
            maxResponseSize?: number | undefined;
            requestsPerMinute?: number | undefined;
            requestsPerHour?: number | undefined;
            executionTimeout?: number | undefined;
        } | undefined;
        bulk?: {
            maxRequestSize?: number | undefined;
            maxResponseSize?: number | undefined;
            requestsPerMinute?: number | undefined;
            requestsPerHour?: number | undefined;
            executionTimeout?: number | undefined;
        } | undefined;
        export?: {
            maxRequestSize?: number | undefined;
            maxResponseSize?: number | undefined;
            requestsPerMinute?: number | undefined;
            requestsPerHour?: number | undefined;
            executionTimeout?: number | undefined;
        } | undefined;
    } | undefined;
}>;
export type ApplicationConfig = z.infer<typeof ApplicationConfigSchema>;
export declare class ConfigurationError extends Error {
    readonly field: string;
    readonly value?: unknown | undefined;
    constructor(field: string, message: string, value?: unknown | undefined);
}
export interface ConfigLoadOptions {
    /** Override default environment detection */
    environment?: Environment;
    /** Throw on missing optional values */
    strict?: boolean;
    /** Custom environment variable prefix */
    prefix?: string;
    /** Additional configuration sources */
    sources?: Record<string, unknown>;
}
//# sourceMappingURL=types.d.ts.map