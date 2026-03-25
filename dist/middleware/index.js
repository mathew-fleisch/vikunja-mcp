"use strict";
/**
 * Middleware Exports
 * Simplified middleware exports without wrapper-on-wrapper patterns
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyBothMiddleware = exports.applyPermissions = exports.applyRateLimiting = exports.RateLimitingMiddleware = exports.rateLimitingMiddleware = exports.TOOL_CATEGORIES = exports.withRateLimit = exports.simplifiedRateLimitMiddleware = exports.SimplifiedRateLimitMiddleware = void 0;
var simplified_rate_limit_1 = require("./simplified-rate-limit");
Object.defineProperty(exports, "SimplifiedRateLimitMiddleware", { enumerable: true, get: function () { return simplified_rate_limit_1.SimplifiedRateLimitMiddleware; } });
Object.defineProperty(exports, "simplifiedRateLimitMiddleware", { enumerable: true, get: function () { return simplified_rate_limit_1.simplifiedRateLimitMiddleware; } });
Object.defineProperty(exports, "withRateLimit", { enumerable: true, get: function () { return simplified_rate_limit_1.withRateLimit; } });
Object.defineProperty(exports, "TOOL_CATEGORIES", { enumerable: true, get: function () { return simplified_rate_limit_1.TOOL_CATEGORIES; } });
// Backward compatibility exports
var simplified_rate_limit_2 = require("./simplified-rate-limit");
Object.defineProperty(exports, "rateLimitingMiddleware", { enumerable: true, get: function () { return simplified_rate_limit_2.rateLimitingMiddleware; } });
Object.defineProperty(exports, "RateLimitingMiddleware", { enumerable: true, get: function () { return simplified_rate_limit_2.RateLimitingMiddleware; } });
var direct_middleware_1 = require("./direct-middleware");
Object.defineProperty(exports, "applyRateLimiting", { enumerable: true, get: function () { return direct_middleware_1.applyRateLimiting; } });
Object.defineProperty(exports, "applyPermissions", { enumerable: true, get: function () { return direct_middleware_1.applyPermissions; } });
Object.defineProperty(exports, "applyBothMiddleware", { enumerable: true, get: function () { return direct_middleware_1.applyBothMiddleware; } });
//# sourceMappingURL=index.js.map