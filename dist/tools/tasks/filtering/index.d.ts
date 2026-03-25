/**
 * Task Filtering Module
 * Provides comprehensive filtering capabilities for task operations
 */
export { TaskFilteringOrchestrator } from './TaskFilteringOrchestrator';
export { FilterValidator } from './FilterValidator';
export { FilterExecutor } from './FilterExecutor';
export { evaluateCondition, evaluateComparison, evaluateDateComparison, parseRelativeDate, evaluateStringComparison, evaluateArrayComparison, evaluateGroup, applyFilter } from './evaluators';
export type { TaskListingArgs, TaskFilteringParams, TaskFilteringResult, TaskFilterValidationConfig, TaskFilteringContext, TaskFilterExecutionResult, TaskFilterStorage } from '../types/filters';
export type { FilterExpression, FilterValidationResult, SavedFilter } from '../../../types/filters';
//# sourceMappingURL=index.d.ts.map