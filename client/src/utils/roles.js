export const ADMIN_REGEX = /^[a-zA-Z0-9._-]+@admin$/;
export const STUDENT_REGEX = /^[a-zA-Z0-9._-]+@dsc$/;

export function classifyRole(username) {
    if (typeof username !== 'string') return null;
    if (ADMIN_REGEX.test(username)) return 'admin';
    if (STUDENT_REGEX.test(username)) return 'student';
    return null;
}