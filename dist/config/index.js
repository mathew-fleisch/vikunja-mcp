"use strict";
/**
 * Configuration Module Entry Point
 * Centralized configuration management for the Vikunja MCP server
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConfiguration = void 0;
__exportStar(require("./types"), exports);
__exportStar(require("./ConfigurationManager"), exports);
// Re-export commonly used functions for convenience
var ConfigurationManager_1 = require("./ConfigurationManager");
Object.defineProperty(exports, "getConfiguration", { enumerable: true, get: function () { return ConfigurationManager_1.getConfiguration; } });
//# sourceMappingURL=index.js.map