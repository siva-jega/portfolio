"use strict";

// Build the maps once, then reuse them for each edit. Keep case-sensitive
// names such as R separate from phrases such as Java Programming.
function createSkillMatcher(data) {
  const lookup = new Map(data.loose);
  const exact = new Map(data.exact);
  return function match(value) {
    const tokens = (value.match(/[a-z0-9][a-z0-9+#.]*|\.[a-z0-9]+/gi) || [])
      .map(t => t.replace(/\.+$/, "")).filter(Boolean);
    const lower = tokens.map(t => t.toLowerCase());
    const seen = new Set();
    const categories = new Map();
    function collect(ids) {
      for (const id of ids || []) {
        if (seen.has(id)) continue;
        seen.add(id);
        const [name, category] = data.entries[id];
        if (!categories.has(category)) categories.set(category, []);
        categories.get(category).push(name);
      }
    }
    for (let i = 0; i < lower.length; i++) {
      for (let n = Math.min(8, lower.length - i); n > 0; n--) {
        collect(lookup.get(lower.slice(i, i + n).join(" ")));
      }
      collect(exact.get(tokens[i]));
    }
    return { count: seen.size, categories, hasTokens: tokens.length > 0 };
  };
}

if (typeof module !== "undefined") module.exports = { createSkillMatcher };
