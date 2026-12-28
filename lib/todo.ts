/**
 * "TODO(founder): …" marks a fact only the founder can supply. It may sit in
 * the content, never on a rendered page: scripts/check-rendered-todos.mts
 * fails `npm run build` if one gets that far.
 */
export const TODO_MARKER = "TODO(founder)";

export const hasTodo = (text: string) => text.includes(TODO_MARKER);

/** The text before the marker; a TODO always runs to the end of its string. */
export const withoutTodo = (text: string) => text.split(TODO_MARKER)[0].trim();
