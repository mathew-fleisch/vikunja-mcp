"use strict";
/**
 * Auth Module Exports - Simplified
 * Eliminated over-engineered testing infrastructure
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.TOOL_PERMISSIONS = exports.PermissionManager = exports.Permission = exports.AuthManager = void 0;
var AuthManager_1 = require("./AuthManager");
Object.defineProperty(exports, "AuthManager", { enumerable: true, get: function () { return AuthManager_1.AuthManager; } });
var permissions_1 = require("./permissions");
Object.defineProperty(exports, "Permission", { enumerable: true, get: function () { return permissions_1.Permission; } });
Object.defineProperty(exports, "PermissionManager", { enumerable: true, get: function () { return permissions_1.PermissionManager; } });
Object.defineProperty(exports, "TOOL_PERMISSIONS", { enumerable: true, get: function () { return permissions_1.TOOL_PERMISSIONS; } });
//# sourceMappingURL=index.js.map