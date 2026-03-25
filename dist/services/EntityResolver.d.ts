/**
 * Entity Resolver Service
 *
 * Handles label and user resolution for batch import operations.
 * This service encapsulates the complex logic for fetching entities from the Vikunja API,
 * handling authentication errors, and creating name-to-ID mappings.
 */
import type { VikunjaClient, Label, User } from 'node-vikunja';
/**
 * Result of entity resolution operations
 */
export interface EntityResolutionResult {
    /** Map of lowercase label names to label IDs */
    labelMap: Map<string, number>;
    /** Map of lowercase usernames to user IDs */
    userMap: Map<string, number>;
    /** Whether user fetch failed due to known authentication issues */
    userFetchFailedDueToAuth: boolean;
    /** Raw labels array for reference */
    projectLabels: Label[];
    /** Raw users array for reference */
    projectUsers: User[];
}
/**
 * Entity Resolver service for mapping label and user names to IDs
 */
export declare class EntityResolver {
    /**
     * Fetches labels and users from the Vikunja API and creates resolution maps
     *
     * This method handles the complex logic of:
     * - Fetching labels with robust error handling for malformed responses
     * - Fetching users with special handling for known Vikunja API authentication issues
     * - Creating case-insensitive name-to-ID mappings
     * - Providing comprehensive logging for debugging
     *
     * @param client - The Vikunja API client to use for fetching entities
     * @returns Promise resolving to entity resolution results
     */
    resolveEntities(client: VikunjaClient): Promise<EntityResolutionResult>;
    /**
     * Fetch labels from the API with robust error handling
     *
     * Handles multiple edge cases:
     * - null/undefined responses
     * - Non-array responses
     * - Network errors
     * - Auth errors (less common for labels than users)
     *
     * @param client - The Vikunja API client
     * @param result - The result object to update with fetched labels
     */
    private fetchLabels;
    /**
     * Fetch users from the API with authentication error handling
     *
     * KNOWN VIKUNJA API ISSUE: Users endpoint often fails with API tokens.
     * This is not a bug in our code - it's a documented Vikunja API limitation.
     *
     * @param client - The Vikunja API client
     * @param result - The result object to update with fetched users
     */
    private fetchUsers;
    /**
     * Create case-insensitive resolution maps from fetched entities
     *
     * This method is more defensive than the original batch-import.ts implementation.
     * The original code would crash on undefined/null titles, but this implementation
     * handles edge cases gracefully by converting them to unique string representations.
     *
     * @param result - The result object to update with resolution maps
     */
    private createResolutionMaps;
}
//# sourceMappingURL=EntityResolver.d.ts.map