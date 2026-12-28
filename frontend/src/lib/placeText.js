/**
 * Compares what someone typed as a place with the suggestions for it. Returns the full name of the
 * place, the text itself if it is something else (free text is allowed), or null if it looks like
 * only the start of a name, such as "jaip".
 */
export function completePlace(typed, suggestions) {
  const text = typed.trim();
  const lower = text.toLowerCase();
  const exact = suggestions.find((s) => s.name.toLowerCase() === lower);
  if (exact) return exact.fullName;
  return suggestions.some((s) => s.name.toLowerCase().startsWith(lower)) ? null : text;
}
