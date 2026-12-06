export const ADMIN_ROOM = 'admins';
export const APPROVED_STUDENTS_ROOM = 'approved-students';
export const studentRoom = (uid) => `user:${uid}`;

/** Live connected count of approved students — used by admin count badge. */
export async function countApprovedStudents(io) {
    const sockets = await io.in(APPROVED_STUDENTS_ROOM).fetchSockets();
    const uniqueUsers = new Set(sockets.map((s) => s.data.user?.uid).filter(Boolean));
    return uniqueUsers.size;
}