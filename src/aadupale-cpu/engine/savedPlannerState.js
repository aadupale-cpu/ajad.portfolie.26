export function parseSavedPlannerState(serialized) {
  if (serialized === null) return null;

  const parsed = JSON.parse(serialized);
  if (!parsed || !Array.isArray(parsed.items)) return null;

  return parsed;
}
