"use strict";
/**
 * Filtering strategy pattern exports
 *
 * This module provides a clean interface for the filtering strategy pattern
 * implementation, allowing easy import of all necessary components.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilteringContext = exports.HybridFilteringStrategy = exports.ClientSideFilteringStrategy = exports.ServerSideFilteringStrategy = void 0;
// Strategy implementations  
var ServerSideFilteringStrategy_1 = require("./ServerSideFilteringStrategy");
Object.defineProperty(exports, "ServerSideFilteringStrategy", { enumerable: true, get: function () { return ServerSideFilteringStrategy_1.ServerSideFilteringStrategy; } });
var ClientSideFilteringStrategy_1 = require("./ClientSideFilteringStrategy");
Object.defineProperty(exports, "ClientSideFilteringStrategy", { enumerable: true, get: function () { return ClientSideFilteringStrategy_1.ClientSideFilteringStrategy; } });
var HybridFilteringStrategy_1 = require("./HybridFilteringStrategy");
Object.defineProperty(exports, "HybridFilteringStrategy", { enumerable: true, get: function () { return HybridFilteringStrategy_1.HybridFilteringStrategy; } });
// Context for strategy selection
var FilteringContext_1 = require("./FilteringContext");
Object.defineProperty(exports, "FilteringContext", { enumerable: true, get: function () { return FilteringContext_1.FilteringContext; } });
//# sourceMappingURL=index.js.map