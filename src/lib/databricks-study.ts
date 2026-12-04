export function isMissingDatabricksExample(snippet: string) {
  const executable = snippet.split("\n")
    .filter((line) => !/^\s*(?:--|#)/.test(line))
    .join("\n").trim();
  return executable.length === 0 || /^select\s+1\s*;?$/i.test(executable);
}
