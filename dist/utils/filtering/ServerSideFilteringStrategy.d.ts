/**
 * Server-side filtering strategy
 *
 * This strategy attempts to use Vikunja's server-side filtering capabilities
 * by passing filter parameters directly to the API. This is the most efficient
 * approach when the server supports advanced filtering.
 */
import type { TaskFilteringStrategy } from './TaskFilteringStrategy';
import type { FilteringParams, FilteringResult } from './types';
export declare class ServerSideFilteringStrategy implements TaskFilteringStrategy {
    execute(params: FilteringParams): Promise<FilteringResult>;
}
//# sourceMappingURL=ServerSideFilteringStrategy.d.ts.map