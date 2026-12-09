/** Compare JSON documents and report changes using escaped JSON Pointer paths. */
export const run = (input) => {
  if (
    !input ||
    !Object.hasOwn(input, "before") ||
    !Object.hasOwn(input, "after")
  )
    throw Error("before and after required");
  const result = [];
  const visit = (a, b, p) => {
    if (JSON.stringify(a) === JSON.stringify(b)) return;
    const obj = (x) => x !== null && typeof x === "object";
    if (obj(a) && obj(b) && Array.isArray(a) === Array.isArray(b)) {
      const keys = Array.isArray(a)
        ? Array.from({ length: Math.max(a.length, b.length) }, (_, i) =>
            String(i),
          )
        : [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
      for (const k of keys) {
        const at = p + "/" + k.replace(/~/g, "~0").replace(/\//g, "~1");
        if (!Object.hasOwn(b, k))
          result.push({ op: "remove", path: at, before: a[k] });
        else if (!Object.hasOwn(a, k))
          result.push({ op: "add", path: at, value: b[k] });
        else visit(a[k], b[k], at);
      }
    } else result.push({ op: "replace", path: p, before: a, value: b });
  };
  visit(input.before, input.after, "");
  return result;
};
