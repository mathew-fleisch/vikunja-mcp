"use strict";
/**
 * Entity Resolver Service
 *
 * Handles label and user resolution for batch import operations.
 * This service encapsulates the complex logic for fetching entities from the Vikunja API,
 * handling authentication errors, and creating name-to-ID mappings.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntityResolver = void 0;
const logger_1 = require("../utils/logger");
const auth_error_handler_1 = require("../utils/auth-error-handler");
/**
 * Entity Resolver service for mapping label and user names to IDs
 */
class EntityResolver {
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
    async resolveEntities(client) {
        const result = {
            labelMap: new Map(),
            userMap: new Map(),
            userFetchFailedDueToAuth: false,
            projectLabels: [],
            projectUsers: [],
        };
        await this.fetchLabels(client, result);
        await this.fetchUsers(client, result);
        this.createResolutionMaps(result);
        // Log the final result for debugging
        logger_1.logger.debug('Label and user maps created', {
            labelMapSize: result.labelMap.size,
            labelMapEntries: Array.from(result.labelMap.entries()),
            userMapSize: result.userMap.size,
        });
        return result;
    }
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
    async fetchLabels(client, result) {
        try {
            const labelsResponse = await client.labels.getLabels({});
            // Handle potential null/undefined response
            if (!labelsResponse) {
                logger_1.logger.warn('Labels response is null/undefined');
                result.projectLabels = [];
                return;
            }
            // Handle non-array responses
            if (!Array.isArray(labelsResponse)) {
                logger_1.logger.warn('Labels response is not an array', {
                    responseType: typeof labelsResponse,
                    response: labelsResponse,
                });
                result.projectLabels = [];
                return;
            }
            // Valid response
            result.projectLabels = labelsResponse;
            logger_1.logger.debug('Labels fetched', {
                count: result.projectLabels.length,
                labels: result.projectLabels.map((l) => ({ id: l.id ?? 0, title: l.title })),
            });
        }
        catch (error) {
            logger_1.logger.error('Failed to fetch labels', {
                error: error instanceof Error ? error.message : String(error),
                stack: error instanceof Error ? error.stack : undefined,
            });
            result.projectLabels = [];
            // Continue without labels mapping
        }
    }
    /**
     * Fetch users from the API with authentication error handling
     *
     * KNOWN VIKUNJA API ISSUE: Users endpoint often fails with API tokens.
     * This is not a bug in our code - it's a documented Vikunja API limitation.
     *
     * @param client - The Vikunja API client
     * @param result - The result object to update with fetched users
     */
    async fetchUsers(client, result) {
        try {
            const usersResponse = await client.users.getUsers({});
            result.projectUsers = usersResponse || [];
            logger_1.logger.debug('Users fetched', { count: result.projectUsers.length });
        }
        catch (error) {
            // This is a known limitation with Vikunja API authentication
            if ((0, auth_error_handler_1.isAuthenticationError)(error)) {
                logger_1.logger.warn('Cannot fetch users due to known Vikunja API authentication issue. Assignees will be skipped.', {
                    error: error instanceof Error ? error.message : String(error),
                });
                result.userFetchFailedDueToAuth = true;
                // Continue without user mapping - assignees will be ignored
            }
            else {
                // Some other error - log but continue
                logger_1.logger.warn('Failed to fetch users', { error });
            }
            result.projectUsers = [];
        }
    }
    /**
     * Create case-insensitive resolution maps from fetched entities
     *
     * This method is more defensive than the original batch-import.ts implementation.
     * The original code would crash on undefined/null titles, but this implementation
     * handles edge cases gracefully by converting them to unique string representations.
     *
     * @param result - The result object to update with resolution maps
     */
    createResolutionMaps(result) {
        // Create case-insensitive label name to ID map
        result.labelMap = new Map((result.projectLabels || [])
            .filter((label) => label !== null && label.id !== null)
            .map((label) => {
            let key;
            if (!('title' in label)) {
                key = '[missing]';
            }
            else if (label.title === null) {
                key = '[null]';
            }
            else if (label.title === undefined) {
                key = '[undefined]';
            }
            else {
                key = String(label.title).toLowerCase();
            }
            return [key, label.id];
        }));
        // Create case-insensitive username to ID map
        result.userMap = new Map((result.projectUsers || [])
            .filter((user) => user !== null && user.id !== null)
            .map((user) => {
            let key;
            if (!('username' in user)) {
                key = '[missing]';
            }
            else if (user.username === null) {
                key = '[null]';
            }
            else if (user.username === undefined) {
                key = '[undefined]';
            }
            else {
                key = String(user.username).toLowerCase();
            }
            return [key, user.id];
        }));
    }
}
exports.EntityResolver = EntityResolver;
//# sourceMappingURL=EntityResolver.js.map