/**
 * Project Validation Module
 * Handles all validation logic for project operations
 */
import type { Project } from 'node-vikunja';
import { validateId as validateSharedId } from '../../utils/validation';
/**
 * Maximum allowed depth for project hierarchy to prevent excessive nesting
 */
export declare const MAX_PROJECT_DEPTH = 10;
/**
 * Validates that an ID is a positive integer
 */
export declare const validateId: typeof validateSharedId;
/**
 * Validates that a hex color is in the correct format (#RRGGBB)
 */
export declare function validateHexColor(hexColor: string): void;
/**
 * Calculates the depth of a project in the hierarchy
 */
export declare function calculateProjectDepth(projectId: number, allProjects: Project[]): number;
/**
 * Gets the maximum depth of a project's subtree
 */
export declare function getMaxSubtreeDepth(projectId: number, allProjects: Project[]): number;
/**
 * Validates move constraints for a project
 */
export declare function validateMoveConstraints(projectId: number, newParentId: number | undefined, allProjects: Project[]): void;
/**
 * Validates project create/update data
 */
export declare function validateProjectData(data: {
    title?: string;
    hexColor?: string;
    parentProjectId?: number;
}, allProjects?: Project[]): void;
//# sourceMappingURL=validation.d.ts.map