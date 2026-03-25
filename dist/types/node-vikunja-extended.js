"use strict";
/**
 * Extended types for node-vikunja client
 *
 * This file provides proper TypeScript typing for node-vikunja features
 * that may not be fully typed in the original library, allowing us to
 * eliminate 'any' casts and eslint-disable statements throughout the codebase.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.isVikunjaClient = isVikunjaClient;
exports.isVikunjaClientConstructor = isVikunjaClientConstructor;
// Type guards for runtime type checking
function isVikunjaClient(client) {
    return (typeof client === 'object' &&
        client !== null &&
        'teams' in client &&
        'labels' in client &&
        'tasks' in client &&
        'projects' in client &&
        'users' in client);
}
function isVikunjaClientConstructor(constructor) {
    return typeof constructor === 'function';
}
//# sourceMappingURL=node-vikunja-extended.js.map