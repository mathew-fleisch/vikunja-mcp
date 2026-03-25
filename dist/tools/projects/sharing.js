"use strict";
/**
 * Project Link Sharing Module
 * Handles link sharing operations for projects
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProjectShare = createProjectShare;
exports.listProjectShares = listProjectShares;
exports.getProjectShare = getProjectShare;
exports.deleteProjectShare = deleteProjectShare;
exports.authProjectShare = authProjectShare;
const types_1 = require("../../types");
const client_1 = require("../../client");
const error_handler_1 = require("../../utils/error-handler");
const validation_1 = require("./validation");
const response_formatter_1 = require("./response-formatter");
const response_factory_1 = require("../../utils/response-factory");
/**
 * Creates a new link share for a project
 */
async function createProjectShare(args) {
    const { projectId, right, label, password, passwordEnabled, expires, shares, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        (0, validation_1.validateId)(projectId, 'project id');
        // Convert string rights to numeric rights for API
        let numericRight;
        if (right === undefined) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share right is required');
        }
        else if (typeof right === 'string') {
            const rightMap = { 'read': 0, 'write': 1, 'admin': 2 };
            const normalizedRight = right.trim().toLowerCase();
            if (!(normalizedRight in rightMap)) {
                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share right must be one of: read, write, admin');
            }
            numericRight = rightMap[normalizedRight] || 0;
        }
        else if (typeof right === 'number') {
            if (![0, 1, 2].includes(right)) {
                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Invalid permission level. Use: 0=Read, 1=Write, 2=Admin');
            }
            numericRight = right;
        }
        else {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share right must be a string or number');
        }
        const client = await (0, client_1.getClientFromContext)();
        // Verify the project exists
        await client.projects.getProject(projectId);
        const shareData = {
            project_id: projectId,
            right: numericRight,
        };
        if (label !== undefined) {
            shareData.label = label.trim();
        }
        if (password !== undefined) {
            shareData.password = password;
            // Automatically enable password when password is provided
            if (passwordEnabled === undefined) {
                shareData.password_enabled = true;
            }
        }
        if (passwordEnabled !== undefined) {
            shareData.password_enabled = passwordEnabled;
        }
        if (expires !== undefined) {
            shareData.expires = expires;
        }
        if (shares !== undefined) {
            (0, validation_1.validateId)(shares, 'shares');
            shareData.shares = shares;
        }
        const createdShare = await client.projects.createLinkShare(projectId, shareData);
        const result = (0, response_formatter_1.createProjectResponse)('create_project_share', `Share created successfully for project ID ${projectId}`, { share: createdShare }, {
            projectId,
            shareRight: right,
            hasPassword: !!password
        }, verbosity, useOptimizedFormat, useAorp);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(result.response),
                }
            ]
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        // Handle 404 errors specifically for share creation
        if (error && typeof error === 'object' && 'statusCode' in error && error.statusCode === 404) {
            throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Project with ID ${projectId} not found`);
        }
        throw (0, error_handler_1.transformApiError)(error, 'Failed to create share');
    }
}
/**
 * Lists all link shares for a project
 */
async function listProjectShares(args) {
    const { projectId, page = 1, perPage = 50, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        (0, validation_1.validateId)(projectId, 'project id');
        const client = await (0, client_1.getClientFromContext)();
        // Verify the project exists
        await client.projects.getProject(projectId);
        // Note: node-vikunja might not have a specific method for listing shares
        // This implementation may need to be adjusted based on the actual API
        const params = {};
        if (page !== 1 || perPage !== 50) {
            params.page = page;
            params.per_page = perPage;
        }
        const shares = await client.projects.getLinkShares(projectId, params);
        const result = (0, response_formatter_1.createProjectResponse)('list_project_shares', `Retrieved ${Array.isArray(shares) ? shares.length : 0} shares for project ${projectId}`, { shares }, {
            projectId,
            page,
            perPage,
            count: Array.isArray(shares) ? shares.length : 0,
            totalShares: Array.isArray(shares) ? shares.length : 0
        }, verbosity, useOptimizedFormat, useAorp);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(result.response),
                }
            ]
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        // Handle 404 errors specifically for share listing
        if (error && typeof error === 'object' && 'statusCode' in error && error.statusCode === 404) {
            throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Project with ID ${projectId} not found`);
        }
        throw (0, error_handler_1.transformApiError)(error, 'Failed to list shares');
    }
}
/**
 * Gets a specific link share by ID
 */
async function getProjectShare(args) {
    const { shareId, projectId, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        if (!shareId || typeof shareId !== 'string' || shareId.trim().length === 0) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share ID must be a non-empty string');
        }
        if (!projectId || typeof projectId !== 'number' || projectId <= 0) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required');
        }
        const client = await (0, client_1.getClientFromContext)();
        const share = await client.projects.getLinkShare(projectId, Number(shareId));
        const safeShareId = typeof shareId === 'string' ? shareId : 'Unknown';
        const shareDisplayName = share.name || `Share #${safeShareId}`;
        const result = (0, response_formatter_1.createProjectResponse)('get_project_share', `Retrieved link share: ${shareDisplayName}`, { share }, { shareId }, verbosity, useOptimizedFormat, useAorp);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(result.response),
                }
            ]
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        // Handle 404 errors specifically for share retrieval
        if (error && typeof error === 'object' && 'statusCode' in error && error.statusCode === 404) {
            throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Share with ID ${shareId} not found for project ${projectId}`);
        }
        throw (0, error_handler_1.transformApiError)(error, 'Failed to get share');
    }
}
/**
 * Deletes a link share
 */
async function deleteProjectShare(args) {
    const { shareId, projectId, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        if (!shareId || typeof shareId !== 'string' || shareId.trim().length === 0) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share ID must be a non-empty string');
        }
        if (!projectId || typeof projectId !== 'number' || projectId <= 0) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Project ID is required');
        }
        const client = await (0, client_1.getClientFromContext)();
        // Get share details before deletion
        const share = await client.projects.getLinkShare(projectId, Number(shareId));
        await client.projects.deleteLinkShare(projectId, Number(shareId));
        const result = (0, response_formatter_1.createProjectResponse)('delete_project_share', `Share with ID ${shareId} deleted successfully`, {
            deleted: true,
            shareId,
            shareName: share.name,
            projectId: share.project_id
        }, {
            projectId: share.project_id,
            shareId,
            shareName: share.name
        }, verbosity, useOptimizedFormat, useAorp);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(result.response),
                }
            ]
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        // Handle 404 errors specifically for share deletion
        if (error && typeof error === 'object' && 'statusCode' in error && error.statusCode === 404) {
            throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Share with ID ${shareId} not found for project ${projectId}`);
        }
        throw (0, error_handler_1.transformApiError)(error, 'Failed to delete share');
    }
}
/**
 * Authenticates access to a shared project
 */
async function authProjectShare(args) {
    const { shareHash, password, verbosity, useOptimizedFormat, useAorp } = args;
    try {
        if (!shareHash || typeof shareHash !== 'string' || shareHash.trim().length === 0) {
            throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, 'Share hash must be a non-empty string');
        }
        const client = await (0, client_1.getClientFromContext)();
        // The authentication is done via the shares API
        const authResult = await client.shares.getShareAuth(shareHash, {
            password: password || '',
        });
        const result = (0, response_formatter_1.createProjectResponse)('auth_project_share', `Successfully authenticated to share`, { auth: authResult }, {
            shareHash,
            hasPassword: !!password,
            authenticated: true
        }, verbosity, useOptimizedFormat, useAorp);
        return {
            content: [
                {
                    type: 'text',
                    text: (0, response_factory_1.formatAorpAsMarkdown)(result.response),
                }
            ]
        };
    }
    catch (error) {
        if (error instanceof types_1.MCPError) {
            throw error;
        }
        // Handle specific error status codes for share authentication
        if (error && typeof error === 'object' && 'statusCode' in error) {
            if (error.statusCode === 401) {
                throw new types_1.MCPError(types_1.ErrorCode.VALIDATION_ERROR, `Invalid password for share`);
            }
            if (error.statusCode === 404) {
                throw new types_1.MCPError(types_1.ErrorCode.NOT_FOUND, `Share with hash ${shareHash} not found`);
            }
        }
        throw (0, error_handler_1.transformApiError)(error, 'Failed to authenticate to share');
    }
}
//# sourceMappingURL=sharing.js.map