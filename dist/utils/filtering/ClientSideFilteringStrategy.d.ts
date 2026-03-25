/**
 * Client-side filtering strategy
 *
 * This strategy loads all tasks from the API and then applies filtering
 * logic on the client side. This is the traditional approach that works
 * with all versions of Vikunja but may be less efficient for large datasets.
 */
import type { TaskFilteringStrategy } from './TaskFilteringStrategy';
import type { FilteringParams, FilteringResult } from './types';
export declare class ClientSideFilteringStrategy implements TaskFilteringStrategy {
    execute(params: FilteringParams): Promise<FilteringResult>;
}
//# sourceMappingURL=ClientSideFilteringStrategy.d.ts.map