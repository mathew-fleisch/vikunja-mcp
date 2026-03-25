import { type ImportedTask } from './JSONParser';
export interface ParseInputOptions {
    format: 'csv' | 'json';
    data: string;
    skipErrors?: boolean;
}
export type { ImportedTask } from './JSONParser';
/**
 * Factory function to parse input data based on format.
 * This centralizes format detection and parser orchestration logic.
 *
 * @param options - Parsing options including format, data, and error handling
 * @returns Array of parsed and validated ImportedTask objects
 * @throws MCPError if parsing fails or validation errors occur
 */
export declare function parseInputData(options: ParseInputOptions): ImportedTask[];
//# sourceMappingURL=InputParserFactory.d.ts.map