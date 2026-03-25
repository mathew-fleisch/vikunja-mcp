/**
 * Task-specific transformers for different verbosity levels
 * Handles transformation of Vikunja task objects based on verbosity settings
 */
import type { Verbosity, TransformerConfig, TransformationResult } from './base';
/**
 * Task interface for type safety
 */
export interface Task {
    id: number;
    title: string;
    description?: string;
    done: boolean;
    priority: number;
    due_date?: string;
    start_date?: string;
    end_date?: string;
    created_at: string;
    updated_at: string;
    completed_at?: string;
    project_id?: number;
    hex_color?: string;
    position?: number;
    identifier?: string;
    index?: number;
    parent_task_id?: number;
    repeat_after?: number;
    percent_done?: number;
    repeat_mode?: number;
    reminder_dates?: string[];
    labels?: Array<{
        id: number;
        title: string;
        description?: string;
        hex_color?: string;
    }>;
    assignees?: Array<{
        id: number;
        username: string;
        email?: string;
    }>;
    subtasks?: Task[];
    related_tasks?: Array<{
        id: number;
        relation_kind: 'parenttask' | 'subtask' | 'related';
        created_by: number;
    }>;
    attachment_count?: number;
    cover_image_attachment_id?: number;
    is_favorite?: boolean;
    [key: string]: string | number | boolean | undefined | Array<string | number | boolean> | Array<{
        id: number;
        title: string;
        description?: string;
        hex_color?: string;
    }> | Array<{
        id: number;
        username: string;
        email?: string;
    }> | Array<Task> | Array<{
        id: number;
        relation_kind: 'parenttask' | 'subtask' | 'related';
        created_by: number;
    }> | {
        id: number;
        title: string;
        description?: string;
        hex_color?: string;
    } | {
        id: number;
        username: string;
        email?: string;
    } | {
        id: number;
        relation_kind: 'parenttask' | 'subtask' | 'related';
        created_by: number;
    } | Task | {
        [key: string]: unknown;
    } | null;
}
/**
 * Optimized task interface
 */
export interface OptimizedTask {
    id: number;
    title: string;
    done?: boolean;
    status?: string;
    description?: string;
    priority?: number;
    due_date?: string;
    created_at?: string;
    updated_at?: string;
    project_id?: number;
    hex_color?: string;
    position?: number;
    identifier?: string;
    index?: number;
    parent_task_id?: number;
    repeat_after?: number;
    percent_done?: number;
    repeat_mode?: number;
    reminder_dates?: string[];
    labels?: Array<{
        id: number;
        title: string;
        description?: string;
        hex_color?: string;
    }>;
    assignees?: Array<{
        id: number;
        username: string;
        email?: string;
    }>;
    subtasks?: number[];
    related_tasks?: Array<{
        id: number;
        relation_kind: 'parenttask' | 'subtask' | 'related';
        created_by: number;
    }>;
    attachment_count?: number;
    cover_image_attachment_id?: number;
    is_favorite?: boolean;
    [key: string]: string | number | boolean | undefined | Array<string | number | boolean> | Array<{
        id: number;
        title: string;
        description?: string;
        hex_color?: string;
    }> | Array<{
        id: number;
        username: string;
        email?: string;
    }> | Array<Task> | Array<{
        id: number;
        relation_kind: 'parenttask' | 'subtask' | 'related';
        created_by: number;
    }> | {
        id: number;
        title: string;
        description?: string;
        hex_color?: string;
    } | {
        id: number;
        username: string;
        email?: string;
    } | {
        id: number;
        relation_kind: 'parenttask' | 'subtask' | 'related';
        created_by: number;
    } | Task | {
        [key: string]: unknown;
    } | null;
}
/**
 * Task transformer class
 */
export declare class TaskTransformer {
    /**
     * Transform a single task based on configuration
     */
    transformTask(task: Task, config: TransformerConfig): TransformationResult<OptimizedTask>;
    /**
     * Transform multiple tasks
     */
    transformTasks(tasks: Task[], config: TransformerConfig): TransformationResult<OptimizedTask[]>;
    /**
     * Apply field transformations to a task
     */
    private applyTransformations;
    /**
     * Apply default transformations for common fields
     */
    private applyDefaultTransformation;
    /**
     * Create a minimal task representation
     */
    static createMinimalTask(task: Task): OptimizedTask;
    /**
     * Create a standard task representation
     */
    static createStandardTask(task: Task): OptimizedTask;
    /**
     * Create a detailed task representation
     */
    static createDetailedTask(task: Task): OptimizedTask;
    /**
     * Create a complete task representation
     */
    static createCompleteTask(task: Task): OptimizedTask;
}
/**
 * Default task transformer instance
 */
export declare const defaultTaskTransformer: TaskTransformer;
/**
 * Utility functions for quick task transformation
 */
export declare function transformTask(task: Task, verbosity: Verbosity): TransformationResult<OptimizedTask>;
export declare function transformTasks(tasks: Task[], verbosity: Verbosity): TransformationResult<OptimizedTask[]>;
/**
 * Quick transformation functions for common verbosity levels
 */
export declare function createMinimalTask(task: Task): OptimizedTask;
export declare function createStandardTask(task: Task): OptimizedTask;
export declare function createDetailedTask(task: Task): OptimizedTask;
export declare function createCompleteTask(task: Task): OptimizedTask;
//# sourceMappingURL=task.d.ts.map