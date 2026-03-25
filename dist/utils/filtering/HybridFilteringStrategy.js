"use strict";
/**
 * Hybrid filtering strategy
 *
 * This strategy attempts server-side filtering first, and falls back to
 * client-side filtering if server-side fails. This provides the best of
 * both worlds: efficiency when possible, reliability always.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.HybridFilteringStrategy = void 0;
const ServerSideFilteringStrategy_1 = require("./ServerSideFilteringStrategy");
const ClientSideFilteringStrategy_1 = require("./ClientSideFilteringStrategy");
const logger_1 = require("../logger");
class HybridFilteringStrategy {
    serverSideStrategy = new ServerSideFilteringStrategy_1.ServerSideFilteringStrategy();
    clientSideStrategy = new ClientSideFilteringStrategy_1.ClientSideFilteringStrategy();
    async execute(params) {
        const { filterString } = params;
        if (!filterString) {
            // No filtering needed, use client-side strategy (which just loads tasks)
            return this.clientSideStrategy.execute(params);
        }
        // Attempt server-side filtering first
        try {
            logger_1.logger.info('Hybrid filtering: attempting server-side filtering first', {
                filter: filterString
            });
            const result = await this.serverSideStrategy.execute(params);
            logger_1.logger.info('Hybrid filtering: server-side filtering succeeded', {
                taskCount: result.tasks.length,
                filter: filterString
            });
            return result;
        }
        catch (error) {
            // Server-side filtering failed, fall back to client-side
            logger_1.logger.warn('Hybrid filtering: server-side filtering failed, falling back to client-side', {
                error: error instanceof Error ? error.message : String(error),
                filter: filterString
            });
            const result = await this.clientSideStrategy.execute(params);
            // Update metadata to reflect that server-side was attempted
            return {
                ...result,
                metadata: {
                    ...result.metadata,
                    serverSideFilteringAttempted: true,
                    filteringNote: 'Server-side filtering failed, client-side filtering applied as fallback'
                }
            };
        }
    }
}
exports.HybridFilteringStrategy = HybridFilteringStrategy;
//# sourceMappingURL=HybridFilteringStrategy.js.map