export const ADMIN_REGEX = /^[a-zA-Z0-9._-]+@admin$/;
export const STUDENT_REGEX = /^[a-zA-Z0-9._-]+@dsc$/;

/** Returns 'admin' | 'student' | null */
export function classifyRole(username) {
    if (typeof username !== 'string') return null;
    const u = username.trim();
    if (ADMIN_REGEX.test(u)) return 'admin';
    if (STUDENT_REGEX.test(u)) return 'student';
    return null;
}