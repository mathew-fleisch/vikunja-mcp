"use strict";
/**
 * Filtering context for strategy selection and execution
 *
 * This class encapsulates the logic for selecting the appropriate filtering
 * strategy based on configuration and environment settings. It maintains
 * the same behavior as the original implementation while providing a
 * cleaner separation of concerns.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilteringContext = void 0;
const ClientSideFilteringStrategy_1 = require("./ClientSideFilteringStrategy");
const HybridFilteringStrategy_1 = require("./HybridFilteringStrategy");
class FilteringContext {
    strategy;
    constructor(config) {
        this.strategy = this.getStrategy(config);
    }
    /**
     * Execute filtering using the selected strategy
     */
    async execute(params) {
        return this.strategy.execute(params);
    }
    /**
     * Select the appropriate filtering strategy based on configuration
     *
     * This method preserves the original environment-based logic:
     * - If server-side filtering is enabled AND we're in production OR the env var is set,
     *   use hybrid filtering (server attempt + client fallback)
     * - Otherwise, use client-side only filtering
     */
    getStrategy(config) {
        const shouldAttemptServerSideFiltering = config.enableServerSide && (process.env.NODE_ENV === 'production' ||
            process.env.VIKUNJA_ENABLE_SERVER_SIDE_FILTERING === 'true');
        if (shouldAttemptServerSideFiltering) {
            return new HybridFilteringStrategy_1.HybridFilteringStrategy();
        }
        return new ClientSideFilteringStrategy_1.ClientSideFilteringStrategy();
    }
}
exports.FilteringContext = FilteringContext;
//# sourceMappingURL=FilteringContext.js.map