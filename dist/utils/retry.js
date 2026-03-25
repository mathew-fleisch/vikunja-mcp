"use strict";
/**
 * Production-Ready Retry with Opossum Circuit Breaker
 * Replaces 374-line custom implementation with battle-tested patterns
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CIRCUIT_BREAKER_NAMES = exports.RETRY_CONFIG = exports.withCircuitBreaker = exports.circuitBreakerRegistry = void 0;
exports.createCircuitBreaker = createCircuitBreaker;
exports.withRetry = withRetry;
exports.withNamedRetry = withNamedRetry;
exports.getHealthStats = getHealthStats;
exports.isRetryableError = isRetryableError;
exports.isTransientError = isTransientError;
exports.withTaskRetry = withTaskRetry;
exports.withBulkRetry = withBulkRetry;
const opossum_1 = __importDefault(require("opossum"));
const logger_1 = require("./logger");
const auth_error_handler_1 = require("./auth-error-handler");
/**
 * Simple circuit breaker registry for tracking and managing circuit breakers
 */
class CircuitBreakerRegistry {
    breakers = new Map();
    register(name, breaker) {
        this.breakers.set(name, breaker);
    }
    get(name) {
        return this.breakers.get(name);
    }
    async resetAll() {
        const promises = Array.from(this.breakers.values()).map(breaker => {
            return new Promise((resolve) => {
                if (breaker.opened) {
                    breaker.close();
                }
                resolve();
            });
        });
        await Promise.all(promises);
    }
    getAllStats() {
        const stats = {};
        for (const [name, breaker] of this.breakers.entries()) {
            stats[name] = breaker.stats;
        }
        return stats;
    }
    getAllStatsSync() {
        return this.getAllStats();
    }
}
exports.circuitBreakerRegistry = new CircuitBreakerRegistry();
// Production-ready defaults
const DEFAULT_OPTIONS = {
    maxRetries: 3,
    timeout: 30000,
    resetTimeout: 30000,
    errorThresholdPercentage: 50,
    volumeThreshold: 5,
    initialDelay: 1000,
    backoffFactor: 2,
    maxDelay: 30000
};
/**
 * Simple circuit breaker factory using opossum directly
 */
function createCircuitBreaker(operation, name, options = {}) {
    // Check if a circuit breaker with this name already exists
    const existingBreaker = exports.circuitBreakerRegistry.get(name);
    if (existingBreaker) {
        return existingBreaker;
    }
    const opts = { ...DEFAULT_OPTIONS, ...options };
    const breaker = new opossum_1.default(operation, {
        timeout: opts.timeout,
        resetTimeout: opts.resetTimeout,
        errorThresholdPercentage: opts.errorThresholdPercentage,
        volumeThreshold: opts.volumeThreshold
    });
    // Register with the global registry
    exports.circuitBreakerRegistry.register(name, breaker);
    // Essential logging only
    breaker.on('open', () => logger_1.logger.warn(`Circuit breaker ${name} opened`));
    breaker.on('close', () => logger_1.logger.info(`Circuit breaker ${name} closed`));
    return breaker;
}
/**
 * Execute operation with automatic retry and circuit breaking
 */
async function withRetry(operation, options = {}) {
    const opts = { ...DEFAULT_OPTIONS, ...options };
    let lastError;
    let delay = opts.initialDelay || 1000;
    for (let attempt = 0; attempt <= (opts.maxRetries || 3); attempt++) {
        try {
            // Use circuit breaker for the operation
            const breaker = createCircuitBreaker(operation, 'anonymous', opts);
            return await breaker.fire();
        }
        catch (error) {
            lastError = error;
            // Check if we should retry this error
            const shouldRetry = opts.shouldRetry
                ? opts.shouldRetry(error)
                : isRetryableError(error);
            // If this is the last attempt or error is not retryable, throw
            if (attempt === (opts.maxRetries || 3) || !shouldRetry) {
                throw error;
            }
            // Log retry attempt
            logger_1.logger.debug(`Retry attempt ${attempt + 1}/${opts.maxRetries || 3} after ${delay}ms`);
            // Wait before retrying with exponential backoff
            await new Promise(resolve => setTimeout(resolve, delay));
            delay = Math.min(delay * (opts.backoffFactor || 2), opts.maxDelay || 30000);
        }
    }
    throw lastError;
}
/**
 * Execute operation with named circuit breaker for stats
 */
async function withNamedRetry(operation, name, options = {}) {
    const breaker = createCircuitBreaker(operation, name, options);
    return breaker.fire();
}
/**
 * Alias for withNamedRetry for backward compatibility
 */
exports.withCircuitBreaker = withNamedRetry;
/**
 * Get circuit breaker health stats
 */
function getHealthStats(breaker) {
    return breaker.stats;
}
/**
 * Check if error is retryable (basic implementation)
 */
function isRetryableError(error) {
    if (error instanceof Error) {
        // Authentication errors are retryable
        if ((0, auth_error_handler_1.isAuthenticationError)(error)) {
            return true;
        }
        const message = error.message.toLowerCase();
        return message.includes('timeout') ||
            message.includes('connection') ||
            message.includes('network') ||
            message.includes('rate limit') ||
            error.code === 'ECONNRESET' ||
            error.code === 'ETIMEDOUT';
    }
    return false;
}
/**
 * Check if error is transient for circuit breaker purposes
 */
function isTransientError(error) {
    if (error instanceof Error) {
        const message = error.message.toLowerCase();
        return message.includes('timeout') ||
            message.includes('timed out') ||
            message.includes('connection') ||
            message.includes('network') ||
            message.includes('rate limit') ||
            message.includes('socket') ||
            message.includes('hang up') ||
            message.includes('econnreset') ||
            message.includes('etimedout') ||
            message.includes('reset by peer') ||
            message.includes('closed unexpectedly') ||
            error.code === 'ECONNRESET' ||
            error.code === 'ETIMEDOUT';
    }
    return false;
}
/**
 * Predefined retry configurations for different operation types
 */
exports.RETRY_CONFIG = {
    AUTH_ERRORS: {
        maxRetries: 3,
        initialDelay: 1000,
        maxDelay: 10000,
        backoffFactor: 2,
        enableCircuitBreaker: true,
        circuitBreakerName: 'vikunja-auth-connect'
    },
    NETWORK_ERRORS: {
        maxRetries: 5,
        initialDelay: 500,
        maxDelay: 30000,
        backoffFactor: 1.5,
        enableCircuitBreaker: true,
        circuitBreakerName: 'vikunja-api-operations'
    },
    TASK_OPERATIONS: {
        maxRetries: 3,
        initialDelay: 1000,
        maxDelay: 15000,
        backoffFactor: 2,
        enableCircuitBreaker: true,
        circuitBreakerName: 'vikunja-task-create'
    },
    BULK_OPERATIONS: {
        maxRetries: 2,
        initialDelay: 2000,
        maxDelay: 20000,
        backoffFactor: 1.5,
        enableCircuitBreaker: true,
        circuitBreakerName: 'vikunja-bulk-operations'
    }
};
/**
 * Circuit breaker name constants for consistent naming across the application
 */
exports.CIRCUIT_BREAKER_NAMES = {
    AUTH_CONNECT: 'vikunja-auth-connect',
    AUTH_REFRESH: 'vikunja-auth-refresh',
    AUTH_STATUS: 'vikunja-auth-status',
    API_OPERATIONS: 'vikunja-api-operations',
    CLIENT_OPERATIONS: 'vikunja-client-operations',
    FILTER_OPERATIONS: 'vikunja-filter-operations',
    TASK_CREATE: 'vikunja-task-create',
    TASK_UPDATE: 'vikunja-task-update',
    TASK_DELETE: 'vikunja-task-delete',
    TASK_GET: 'vikunja-task-get',
    TASK_LIST: 'vikunja-task-list',
    TASK_RELATIONS: 'vikunja-task-relations',
    TASK_ASSIGNEES: 'vikunja-task-assignees',
    TASK_LABELS: 'vikunja-task-labels',
    PROJECT_CRUD: 'vikunja-project-crud',
    PROJECT_HIERARCHY: 'vikunja-project-hierarchy',
    PROJECT_SHARING: 'vikunja-project-sharing',
    BULK_OPERATIONS: 'vikunja-bulk-operations',
    BULK_IMPORT: 'vikunja-bulk-import',
    BULK_EXPORT: 'vikunja-bulk-export'
};
/**
 * Execute task operations with task-specific circuit breaker
 */
async function withTaskRetry(operation, operationType, options = {}) {
    const name = `vikunja-task-${operationType}`;
    return withNamedRetry(operation, name, options);
}
/**
 * Execute bulk operations with bulk-specific circuit breaker
 */
async function withBulkRetry(operation, operationType, options = {}) {
    const name = `vikunja-bulk-${operationType}`;
    return withNamedRetry(operation, name, options);
}
//# sourceMappingURL=retry.js.map