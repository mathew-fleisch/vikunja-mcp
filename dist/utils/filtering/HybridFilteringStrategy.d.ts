/**
 * Hybrid filtering strategy
 *
 * This strategy attempts server-side filtering first, and falls back to
 * client-side filtering if server-side fails. This provides the best of
 * both worlds: efficiency when possible, reliability always.
 */
import type { TaskFilteringStrategy } from './TaskFilteringStrategy';
import type { FilteringParams, FilteringResult } from './types';
export declare class HybridFilteringStrategy implements TaskFilteringStrategy {
    private serverSideStrategy;
    private clientSideStrategy;
    execute(params: FilteringParams): Promise<FilteringResult>;
}
//# sourceMappingURL=HybridFilteringStrategy.d.ts.map