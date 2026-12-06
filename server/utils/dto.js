/**
 * Admin CRUD view — includes the hidden values.
 */
export function questionForAdminCRUD(q) {
    return {
        id: q._id.toString(),
        text: q.text,
        options: (q.options || []).map(o => ({ id: o.id, text: o.text, value: o.value })), // <-- Added (q.options || [])
        createdAt: q.createdAt
    };
}
/**
 * Live-quiz view — STRIPS the hidden values.
 * The values are only sent individually via the `student:option-value` event.
 */
export function questionForQuiz(q) {
    return {
        id: q._id.toString(),
        text: q.text,
        options: q.options.map(o => ({ id: o.id, text: o.text })) // <-- No value!
    };
}