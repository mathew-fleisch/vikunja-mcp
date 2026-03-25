"use strict";
/**
 * Filter execution engine for task filtering operations
 * Handles the execution of filters and applies additional post-processing
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilterExecutor = void 0;
const filtering_1 = require("../../../utils/filtering");
const memory_1 = require("../../../utils/memory");
const types_1 = require("../../../types");
const logger_1 = require("../../../utils/logger");
/**
 * Executes filtering operations on tasks with comprehensive error handling
 */
exports.FilterExecutor = {
    /**
     * Executes task filtering with the provided parameters
     */
    async executeFiltering(args, filterExpression, filterString, params, _storage) {
        try {
            // Execute filtering using strategy pattern
            const filteringContext = new filtering_1.FilteringContext({
                enableServerSide: Boolean(filterString)
            });
            const filteringParams = {
                args: args,
                filterExpression,
                filterString,
                params
            };
            const filteringResult = await filteringContext.execute(filteringParams);
            const tasks = filteringResult.tasks;
            // Extract metadata for response formatting
            const { serverSideFilteringUsed, serverSideFilteringAttempted, } = filteringResult.metadata;
            // Additional memory protection: validate actual loaded task count
            const actualTaskCount = tasks.length;
            const finalTaskCountValidation = (0, memory_1.validateTaskCountLimit)(actualTaskCount);
            let memoryInfo;
            if (!finalTaskCountValidation.allowed) {
                // Log warning but don't fail since tasks are already loaded
                logger_1.logger.warn('Loaded task count exceeds recommended limits', {
                    actualCount: actualTaskCount,
                    maxRecommended: finalTaskCountValidation.maxAllowed,
                    estimatedMemoryMB: finalTaskCountValidation.estimatedMemoryMB
                });
                memoryInfo = {
                    actualCount: actualTaskCount,
                    maxAllowed: finalTaskCountValidation.maxAllowed,
                    estimatedMemoryMB: finalTaskCountValidation.estimatedMemoryMB
                };
                // For extremely large datasets, still enforce hard limits
                if (actualTaskCount > finalTaskCountValidation.maxAllowed * 1.5) {
                    throw new types_1.MCPError(types_1.ErrorCode.INTERNAL_ERROR, (0, memory_1.createTaskLimitExceededMessage)('process loaded tasks', actualTaskCount));
                }
            }
            // Log memory usage for monitoring
            (0, memory_1.logMemoryUsage)('task listing', actualTaskCount);
            // Apply post-processing filters
            const processedTasks = exports.FilterExecutor.applyPostProcessingFilters(tasks, args);
            // Determine filtering method message and metadata from strategy result
            const filteringMetadata = exports.FilterExecutor.createFilteringMetadata(filterString, serverSideFilteringUsed, serverSideFilteringAttempted, filteringResult.metadata.filteringNote);
            // Build return object, only including defined properties to satisfy exactOptionalPropertyTypes
            const result = {
                success: true,
                tasks: processedTasks,
                metadata: filteringMetadata,
            };
            if (memoryInfo !== undefined) {
                result.memoryInfo = memoryInfo;
            }
            return result;
        }
        catch (error) {
            if (error instanceof types_1.MCPError) {
                throw error;
            }
            // Log the full error for debugging filter issues
            logger_1.logger.error('Task filtering execution error:', {
                error: error instanceof Error ? error.message : String(error),
                params: params,
                filter: args.filter,
                filterId: args.filterId,
            });
            // Re-throw original error to be handled by main function
            throw error;
        }
    },
    /**
     * Applies post-processing filters that aren't handled by the main filtering strategies
     */
    applyPostProcessingFilters(tasks, args) {
        let filteredTasks = [...tasks];
        // Filter by done status if specified (this is a simpler filter that works)
        if (args.done !== undefined) {
            filteredTasks = filteredTasks.filter((task) => task.done === args.done);
        }
        return filteredTasks;
    },
    /**
     * Creates filtering metadata for response formatting
     */
    createFilteringMetadata(filterString, serverSideFilteringUsed, serverSideFilteringAttempted, filteringNote) {
        if (filterString) {
            if (serverSideFilteringUsed) {
                return {
                    serverSideFilteringUsed: true,
                    serverSideFilteringAttempted: true,
                    clientSideFiltering: false,
                    filteringNote,
                };
            }
            else if (serverSideFilteringAttempted) {
                return {
                    serverSideFilteringUsed: false,
                    serverSideFilteringAttempted: true,
                    clientSideFiltering: true,
                    filteringNote,
                };
            }
            else {
                return {
                    serverSideFilteringUsed: false,
                    serverSideFilteringAttempted: false,
                    clientSideFiltering: true,
                    filteringNote,
                };
            }
        }
        else {
            return {
                serverSideFilteringUsed: false,
                serverSideFilteringAttempted: false,
                clientSideFiltering: false,
                filteringNote,
            };
        }
    },
    /**
     * Prepares query parameters for API calls
     */
    prepareQueryParameters(args) {
        const params = {};
        // Build query parameters
        if (args.page !== undefined)
            params.page = args.page;
        if (args.perPage !== undefined)
            params.per_page = args.perPage;
        if (args.search !== undefined)
            params.s = args.search;
        if (args.sort !== undefined)
            params.sort_by = args.sort;
        // Memory protection: Check if we should implement pagination limits
        // Note: Vikunja API doesn't provide task count endpoints, so we use conservative defaults
        // and rely on user-provided pagination parameters
        if (!params.per_page) {
            // Set default pagination to prevent unbounded loading
            params.per_page = 1000; // Conservative default
            if (!params.page) {
                params.page = 1;
            }
            logger_1.logger.info('Applied default pagination for memory protection', {
                per_page: params.per_page,
                page: params.page
            });
        }
        return params;
    },
    /**
     * Validates loaded tasks against memory constraints
     */
    validateLoadedTaskCount(tasks) {
        const actualTaskCount = tasks.length;
        const finalTaskCountValidation = (0, memory_1.validateTaskCountLimit)(actualTaskCount);
        const warnings = [];
        if (!finalTaskCountValidation.allowed) {
            // Log warning but don't fail since tasks are already loaded
            logger_1.logger.warn('Loaded task count exceeds recommended limits', {
                actualCount: actualTaskCount,
                maxRecommended: finalTaskCountValidation.maxAllowed,
                estimatedMemoryMB: finalTaskCountValidation.estimatedMemoryMB
            });
            warnings.push(`Loaded ${actualTaskCount} tasks, which exceeds recommended limit of ${finalTaskCountValidation.maxAllowed}. ` +
                `Estimated memory usage: ${finalTaskCountValidation.estimatedMemoryMB}MB.`);
            // For extremely large datasets, still enforce hard limits
            if (actualTaskCount > finalTaskCountValidation.maxAllowed * 1.5) {
                return {
                    isValid: false,
                    warnings,
                    shouldThrow: true
                };
            }
        }
        return {
            isValid: true,
            warnings,
            shouldThrow: false
        };
    },
};
//# sourceMappingURL=FilterExecutor.js.map