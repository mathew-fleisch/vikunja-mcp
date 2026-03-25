"use strict";
/**
 * Constants for task operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.REPEAT_MODE_MAP = exports.MAX_BULK_OPERATION_TASKS = exports.BULK_OPERATION_BATCH_SIZE = exports.AUTH_ERROR_MESSAGES = void 0;
// Error message constants
exports.AUTH_ERROR_MESSAGES = {
    ASSIGNEE_CREATE: 'Assignee operations may have authentication issues with certain Vikunja API versions. ' +
        'This is a known limitation. The task was created but assignees could not be added.',
    ASSIGNEE_UPDATE: 'Assignee operations may have authentication issues with certain Vikunja API versions. ' +
        'This is a known limitation. Other task fields were updated but assignees could not be changed.',
    ASSIGNEE_ASSIGN: 'Assignee operations may have authentication issues with certain Vikunja API versions. ' +
        'This is a known limitation that prevents assigning users to tasks.',
    ASSIGNEE_REMOVE: 'Assignee removal operations may have authentication issues with certain Vikunja API versions. ' +
        'This is a known limitation that prevents removing users from tasks.',
    ASSIGNEE_REMOVE_PARTIAL: 'Assignee removal operations may have authentication issues with certain Vikunja API versions. ' +
        'This is a known limitation. New assignees were added but old assignees could not be removed.',
    ASSIGNEE_BULK_UPDATE: 'Assignee operations may have authentication issues with certain Vikunja API versions. ' +
        'This is a known limitation that prevents bulk updating assignees.',
    LABEL_CREATE: 'Label operations may have authentication issues with certain Vikunja API versions. ' +
        'This is a known limitation. The task was created but labels could not be added.',
    LABEL_UPDATE: 'Label operations may have authentication issues with certain Vikunja API versions. ' +
        'This is a known limitation. Other task fields were updated but labels could not be changed.',
};
// Bulk operation constants
exports.BULK_OPERATION_BATCH_SIZE = 10;
exports.MAX_BULK_OPERATION_TASKS = 100;
// Repeat mode mapping for bulk update API
// Maps user-friendly string values to Vikunja API numeric codes
exports.REPEAT_MODE_MAP = {
    default: 0,
    month: 1,
    from_current: 2,
};
//# sourceMappingURL=constants.js.map