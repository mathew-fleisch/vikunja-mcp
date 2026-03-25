"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseInputData = parseInputData;
const types_1 = require("../types");
const CSVParser_1 = require("./CSVParser");
const JSONParser_1 = require("./JSONParser");
const logger_1 = require("../utils/logger");
/**
 * Factory function to parse input data based on format.
 * This centralizes format detection and parser orchestration logic.
 *
 * @param options - Parsing options including format, data, and error handling
 * @returns Array of parsed and validated ImportedTask objects
 * @throws MCPError if parsing fails or validation errors occur
 */
function parseInputData(options) {
    const { format, data, skipErrors = false } = options;
    // Validate input parameters
    if (!data || data.trim() === '') {
        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Input data cannot be empty');
    }
    try {
        switch (format) {
            case 'json':
                return (0, JSONParser_1.parseJSONInput)(data);
            case 'csv':
                return parseCSVInput(data, skipErrors);
            default: {
                // Use format directly for error message
                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Unsupported format: ${String(format)}. Supported formats are: csv, json`);
            }
        }
    }
    catch (error) {
        // Re-throw MCP errors as-is
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        // Wrap other errors in MCPError
        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Failed to parse ${format} input: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
/**
 * Parse CSV input data and return array of ImportedTask objects.
 * Extracted from batch-import.ts to improve modularity and testability.
 *
 * @param data - Raw CSV string data
 * @param skipErrors - Whether to skip invalid rows or throw an error
 * @returns Array of parsed and validated ImportedTask objects
 * @throws MCPError if CSV structure is invalid or validation fails (when skipErrors=false)
 */
function parseCSVInput(data, skipErrors = false) {
    const tasks = [];
    // Split into lines and filter out empty lines
    const lines = data.split('\n').filter((line) => line.trim());
    if (lines.length < 2) {
        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'CSV must have at least a header row and one data row');
    }
    // Parse header
    const headers = (0, CSVParser_1.parseCSVLine)(lines[0] || '');
    const requiredHeaders = ['title'];
    const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h));
    if (missingHeaders.length > 0) {
        throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Missing required CSV headers: ${missingHeaders.join(', ')}`);
    }
    // Parse data rows
    for (let i = 1; i < lines.length; i++) {
        const values = (0, CSVParser_1.parseCSVLine)(lines[i] || '');
        // Skip empty rows
        if (values.every((value) => !value || value.trim() === '')) {
            continue;
        }
        const taskData = {};
        headers.forEach((header, index) => {
            const value = values[index];
            if (value) {
                switch (header) {
                    case 'title':
                        taskData.title = value;
                        break;
                    case 'description':
                        taskData.description = value;
                        break;
                    case 'done':
                        taskData.done = value.toLowerCase() === 'true';
                        break;
                    case 'dueDate':
                        taskData.dueDate = value;
                        break;
                    case 'priority':
                        taskData.priority = parseInt(value, 10);
                        break;
                    case 'labels':
                        taskData.labels = value ? value.split(';').map((l) => l.trim()).filter((l) => l.length > 0) : [];
                        logger_1.logger.debug('Parsed labels from CSV', {
                            rawValue: value,
                            parsedLabels: taskData.labels,
                        });
                        break;
                    case 'assignees':
                        taskData.assignees = value ? value.split(';').map((a) => a.trim()).filter((a) => a.length > 0) : [];
                        break;
                    case 'startDate':
                        taskData.startDate = value;
                        break;
                    case 'endDate':
                        taskData.endDate = value;
                        break;
                    case 'hexColor':
                        taskData.hexColor = value;
                        break;
                    case 'percentDone':
                        taskData.percentDone = parseInt(value, 10);
                        break;
                    case 'repeatAfter':
                        taskData.repeatAfter = parseInt(value, 10);
                        break;
                    case 'repeatMode':
                        taskData.repeatMode = parseInt(value, 10);
                        break;
                }
            }
        });
        try {
            const validatedTask = JSONParser_1.importedTaskSchema.parse(taskData);
            tasks.push(validatedTask);
        }
        catch (error) {
            if (!skipErrors) {
                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Invalid task data at row ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
            // If skipErrors is true, we skip this row and continue
        }
    }
    return tasks;
}
//# sourceMappingURL=InputParserFactory.js.map