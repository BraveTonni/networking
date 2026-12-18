export function parseSocialLinks(text: string): Record<string, string> | null {
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  if (lines.length === 0) {
    return null;
  }
  const result: Record<string, string> = {};
  for (const line of lines) {
    const colon = line.indexOf(":");
    if (colon === -1) {
      result[line] = "";
    } else {
      result[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
    }
  }
  return result;
}

export function serializeSocialLinks(value: Record<string, string> | null): string {
  if (!value) {
    return "";
  }
  return Object.entries(value)
    .map(([key, val]) => `${key}: ${val}`)
    .join("\n");
}
