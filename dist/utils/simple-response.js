"use strict";
/**
 * Simple Response Formatter
 * Replaces the over-engineered 2,925-line AORP system with direct, clean responses
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSuccessResponse = createSuccessResponse;
exports.createErrorResponse = createErrorResponse;
exports.formatSuccessMessage = formatSuccessMessage;
exports.formatErrorMessage = formatErrorMessage;
exports.formatMcpResponse = formatMcpResponse;
/**
 * Create a simple success response
 * Replaces complex AORP factory with direct formatting
 */
function createSuccessResponse(operation, message, data, metadata) {
    const content = formatSuccessMessage(operation, message, data, metadata);
    return {
        content,
        metadata: {
            timestamp: new Date().toISOString(),
            success: true,
            operation,
            ...metadata,
        },
    };
}
/**
 * Create a simple error response
 * Replaces complex AORP error handling with direct formatting
 */
function createErrorResponse(operation, message, errorCode = 'UNKNOWN_ERROR', metadata) {
    const content = formatErrorMessage(operation, message, errorCode, metadata);
    return {
        content,
        metadata: {
            timestamp: new Date().toISOString(),
            success: false,
            operation,
            error: {
                code: errorCode,
                message,
            },
            ...metadata,
        },
    };
}
/**
 * Format success message in clean markdown
 * Replaces complex AORP markdown formatting
 */
function formatSuccessMessage(operation, message, data, metadata) {
    let content = `## ✅ Success\n\n${message}\n\n**Operation:** ${operation}\n\n`;
    // Include metadata first if provided
    if (metadata && typeof metadata === 'object') {
        const metadataEntries = Object.entries(metadata).filter(([_, value]) => value !== undefined && value !== null);
        if (metadataEntries.length > 0) {
            content += formatObjectData(metadata);
        }
    }
    if (data) {
        // Check for known collection types first
        const collection = data.tasks || data.projects || data.labels || data.users || data.items;
        if (collection && Array.isArray(collection)) {
            content += `**Results:** ${collection.length} item(s)\n\n`;
            if (collection.length > 0 && collection.length <= 10) {
                content += formatDataItems(collection);
            }
        }
        else if (Array.isArray(data)) {
            content += `**Results:** ${data.length} item(s)\n\n`;
            if (data.length > 0 && data.length <= 10) {
                content += formatDataItems(data);
            }
        }
        else if (data && typeof data === 'object') {
            content += formatObjectData(data);
        }
    }
    return content;
}
/**
 * Format error message in clean markdown
 * Replaces complex AORP error formatting
 */
function formatErrorMessage(operation, message, errorCode, metadata) {
    let output = `## ❌ Error\n\n${message}\n\n**Error Code:** ${errorCode}`;
    // Include important metadata fields in error output
    if (metadata) {
        // Add operation if different from default
        if (metadata.operation && metadata.operation !== operation) {
            output += `\n\n**Operation:** ${metadata.operation}`;
        }
        // Add failed IDs if present
        if (metadata.failedIds && Array.isArray(metadata.failedIds)) {
            output += `\n\n**FailedIds**:\n${JSON.stringify(metadata.failedIds)}`;
        }
        // Add failed count if present
        if (typeof metadata.failedCount === 'number') {
            output += `\n\n**FailedCount**:\n${metadata.failedCount}`;
        }
        // Add failures array if present
        if (metadata.failures && Array.isArray(metadata.failures)) {
            output += `\n\n**Failures**:\n${JSON.stringify(metadata.failures, null, 2)}`;
        }
        // Add count if present
        if (metadata.count !== undefined) {
            output += `\n\n**count:** ${metadata.count}`;
        }
    }
    output += '\n\n';
    return output;
}
/**
 * Format a single Task object with rich details
 */
function formatTaskItem(task, index) {
    const parts = [];
    // Header with title and ID
    parts.push(`### ${index + 1}. **${task.title}** (ID: ${task.id})`);
    // Status
    const status = task.done ? '✅ Done' : '❌ Not Done';
    parts.push(`- **Status:** ${status}`);
    // Priority (if set)
    if (task.priority !== undefined && task.priority > 0) {
        const stars = '⭐'.repeat(Math.min(task.priority, 5));
        parts.push(`- **Priority:** ${stars} (${task.priority}/5)`);
    }
    // Due date (if set)
    if (task.due_date) {
        parts.push(`- **Due:** ${task.due_date}`);
    }
    // Progress (if set)
    if (task.percent_done !== undefined && task.percent_done > 0) {
        parts.push(`- **Progress:** ${task.percent_done}%`);
    }
    // Project ID (if set)
    if (task.project_id) {
        parts.push(`- **Project:** ${task.project_id}`);
    }
    // Labels (if any)
    if (task.labels && task.labels.length > 0) {
        const labelTitles = task.labels.map(l => l.title).join(', ');
        parts.push(`- **Labels:** ${labelTitles}`);
    }
    // Assignees (if any)
    if (task.assignees && task.assignees.length > 0) {
        const assigneeNames = task.assignees.map(a => {
            const email = a.email ? ` (${a.email})` : '';
            return `${a.username}${email}`;
        }).join(', ');
        parts.push(`- **Assignees:** ${assigneeNames}`);
    }
    // Description (if exists)
    if (task.description) {
        parts.push(`- **Description:** ${task.description}`);
    }
    return parts.join('\n') + '\n';
}
/**
 * Format array data items
 */
function formatDataItems(items) {
    return items.map((item, index) => {
        if (typeof item === 'object' && item !== null) {
            // Check if this is a Task object with rich data
            const task = item;
            if (task.title && (task.description || task.priority !== undefined ||
                task.due_date || task.labels || task.assignees || task.done !== undefined)) {
                return formatTaskItem(task, index);
            }
            // Fallback to simple formatting for other object types
            const id = item.id || index + 1;
            const title = item.title || item.name || JSON.stringify(item);
            return `${index + 1}. **${title}** (ID: ${id})`;
        }
        return `${index + 1}. ${JSON.stringify(item)}`;
    }).join('\n') + '\n\n';
}
/**
 * Format object data
 */
function formatObjectData(data) {
    const entries = Object.entries(data);
    if (entries.length === 0)
        return '';
    return entries
        .filter(([_, value]) => value !== undefined && value !== null)
        .map(([key, value]) => {
        const formattedValue = typeof value === 'object' && value !== null
            ? JSON.stringify(value, null, 2)
            : String(value);
        return `**${key}:** ${formattedValue}`;
    })
        .join('\n') + '\n\n';
}
/**
 * Format response as MCP content array
 * Direct replacement for AORP formatting
 */
function formatMcpResponse(response) {
    return [{
            type: 'text',
            text: response.content,
        }];
}
// Note: ResponseData and DataItem are exported from types/index.ts
//# sourceMappingURL=simple-response.js.map