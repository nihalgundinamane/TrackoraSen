/**
 * TrackoraSen — Version 3.0
 *
 * One place that says which version this build is. The number shows on the
 * Home page and in Settings, is stamped into every backup file, and mirrors package.json.
 */
export const APP_VERSION = '3.0';

/** Backup file layout. 1 = bare array, 2 = envelope (ratings 1–10), 3 = envelope (ratings 0–100 %, settings). */
export const BACKUP_VERSION = 3;
