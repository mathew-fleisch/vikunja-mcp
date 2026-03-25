/**
 * Extended types for node-vikunja client
 *
 * This file provides proper TypeScript typing for node-vikunja features
 * that may not be fully typed in the original library, allowing us to
 * eliminate 'any' casts and eslint-disable statements throughout the codebase.
 */
import type { VikunjaClient, Task, Project, TeamService, LabelService, TaskService, ProjectService, UserService } from 'node-vikunja';
export type { VikunjaClient, Task, Project, TeamService, LabelService, TaskService, ProjectService, UserService, } from 'node-vikunja';
export interface VikunjaClientConstructor {
    new (baseUrl: string, token?: string): VikunjaClient;
}
export interface VikunjaModule {
    VikunjaClient: VikunjaClientConstructor;
}
export interface ProjectExportData {
    project: Project;
    tasks: Task[];
    subprojects?: ProjectExportData[];
}
export interface ExportOptions {
    includeChildren?: boolean;
    format?: 'json' | 'csv';
    visitedIds?: Set<number>;
}
export interface TypedVikunjaClient extends VikunjaClient {
    teams: TeamService;
    labels: LabelService;
    tasks: TaskService;
    projects: ProjectService;
    users: UserService;
}
export declare function isVikunjaClient(client: unknown): client is VikunjaClient;
export declare function isVikunjaClientConstructor(constructor: unknown): constructor is VikunjaClientConstructor;
export type { VikunjaClient as Client, TeamService as Teams, LabelService as Labels, TaskService as Tasks, ProjectService as Projects, UserService as Users, } from 'node-vikunja';
//# sourceMappingURL=node-vikunja-extended.d.ts.map