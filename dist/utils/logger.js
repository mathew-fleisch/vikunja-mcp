"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = exports.LogLevel = void 0;
const util_1 = require("util");
var LogLevel;
(function (LogLevel) {
    LogLevel[LogLevel["ERROR"] = 0] = "ERROR";
    LogLevel[LogLevel["WARN"] = 1] = "WARN";
    LogLevel[LogLevel["INFO"] = 2] = "INFO";
    LogLevel[LogLevel["DEBUG"] = 3] = "DEBUG";
})(LogLevel || (exports.LogLevel = LogLevel = {}));
class Logger {
    level;
    levelNames = {
        [LogLevel.ERROR]: 'ERROR',
        [LogLevel.WARN]: 'WARN',
        [LogLevel.INFO]: 'INFO',
        [LogLevel.DEBUG]: 'DEBUG',
    };
    constructor() {
        // AORP requires comprehensive logging - always enable debug level
        this.level = LogLevel.DEBUG;
    }
    log(level, message, ...args) {
        if (level <= this.level) {
            const timestamp = new Date().toISOString();
            const levelStr = this.levelNames[level];
            const formattedMessage = (0, util_1.format)(message, ...args);
            // Always use console.error for MCP servers as stdout is reserved for protocol
            console.error(`[${timestamp}] [${levelStr}] ${formattedMessage}`);
        }
    }
    error(message, ...args) {
        this.log(LogLevel.ERROR, message, ...args);
    }
    warn(message, ...args) {
        this.log(LogLevel.WARN, message, ...args);
    }
    info(message, ...args) {
        this.log(LogLevel.INFO, message, ...args);
    }
    debug(message, ...args) {
        this.log(LogLevel.DEBUG, message, ...args);
    }
}
exports.logger = new Logger();
//# sourceMappingURL=logger.js.map