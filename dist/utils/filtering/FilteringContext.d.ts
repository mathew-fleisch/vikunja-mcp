/**
 * Filtering context for strategy selection and execution
 *
 * This class encapsulates the logic for selecting the appropriate filtering
 * strategy based on configuration and environment settings. It maintains
 * the same behavior as the original implementation while providing a
 * cleaner separation of concerns.
 */
import type { FilteringParams, FilteringResult, StrategyConfig } from './types';
export declare class FilteringContext {
    private strategy;
    constructor(config: StrategyConfig);
    /**
     * Execute filtering using the selected strategy
     */
    execute(params: FilteringParams): Promise<FilteringResult>;
    /**
     * Select the appropriate filtering strategy based on configuration
     *
     * This method preserves the original environment-based logic:
     * - If server-side filtering is enabled AND we're in production OR the env var is set,
     *   use hybrid filtering (server attempt + client fallback)
     * - Otherwise, use client-side only filtering
     */
    private getStrategy;
}
//# sourceMappingURL=FilteringContext.d.ts.map