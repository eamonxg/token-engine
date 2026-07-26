import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));

// `files` is a whitelist: a module reachable from an entry point but missing
// from it is absent from the published tarball, so the package installs and
// then throws ERR_MODULE_NOT_FOUND on import. v1.3.0 shipped exactly that way
// after structure.js was added without updating the list.
const localImports = (file) => {
  const src = readFileSync(resolve(root, file), "utf8");
  return [...src.matchAll(/from\s+"(\.\/[^"]+)"/g)].map((m) =>
    m[1].replace(/^\.\//, ""),
  );
};

test("every module reachable from an entry point is in files", () => {
  const entries = Object.values(pkg.exports).map((p) => p.replace(/^\.\//, ""));
  const seen = new Set();
  const queue = [...entries];

  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    for (const dep of localImports(file)) queue.push(dep);
  }

  for (const file of seen) {
    assert.ok(
      pkg.files.includes(file),
      `${file} is reachable from an entry point but missing from package.json "files" — it would not be published`,
    );
  }
});

test("every entry point in exports is itself published", () => {
  for (const target of Object.values(pkg.exports)) {
    const file = target.replace(/^\.\//, "");
    assert.ok(pkg.files.includes(file), `export target not in files: ${file}`);
  }
});
