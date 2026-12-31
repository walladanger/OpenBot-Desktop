#!/usr/bin/env node
// OpenBot-Desktop clean-up after each upstream sync.
// The Android app (apps/mobile) and its update server (apps/mobile-updates)
// are left out, so this drops the root package.json scripts that run them and
// rebuilds bun.lock without those two workspaces.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

// Removes calls to scripts that no longer exist from `a && b && c` chains and
// from `bun run --parallel x y z` lists, and drops a script left with nothing.
function pruneScriptCalls(scripts) {
  let changed = true;
  let removed = 0;
  while (changed) {
    changed = false;
    for (const [name, cmd] of Object.entries(scripts)) {
      const parts = cmd.split(" && ").map((part) => {
        const m = part.match(/^bun run((?:\s+--[\w-]+)*)\s+(.+)$/);
        if (!m || /--cwd/.test(m[1])) return part;
        const flags = m[1];
        const names = m[2].split(/\s+/);
        if (flags.includes("--parallel")) {
          const kept = names.filter((n) => /[*'"]/.test(n) || n.startsWith("-") || scripts[n]);
          if (kept.length === names.length) return part;
          return kept.length ? `bun run${flags} ${kept.join(" ")}` : null;
        }
        const first = names[0];
        if (/[*'"]/.test(first) || first.startsWith("-") || scripts[first]) return part;
        return null;
      });
      const next = parts.filter((p) => p !== null).join(" && ");
      if (next !== cmd) {
        changed = true;
        if (next) scripts[name] = next;
        else {
          delete scripts[name];
          removed++;
        }
      }
    }
  }
  return removed;
}

const root = process.cwd();
const pkgPath = path.join(root, "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));

let removed = 0;
for (const [name, cmd] of Object.entries(pkg.scripts ?? {})) {
  if (/mobile/.test(name) || /apps\/mobile|scripts\/[\w-]*mobile/.test(cmd)) {
    delete pkg.scripts[name];
    removed++;
  }
}
// Some upstream test and tool scripts import code from the Android app. They
// can't run here, so remove them (and anything that imports them), then the
// package.json scripts that call them. App code itself must never need the
// Android app: if it does, stop so the sync PR doesn't ship a broken build.
const removedDirs = ["apps/mobile/", "apps/mobile-updates/"];
const scanRoots = ["scripts", "tools", ".agents", "docs", "src", "packages", "apps", "remote"];
const removable = (f) => /^(scripts|tools|\.agents|docs)\//.test(f);
const codeFiles = [];
const walk = (dir) => {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".git") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(m?[jt]sx?|cjs)$/.test(e.name)) codeFiles.push(p.split(path.sep).join("/"));
  }
};
for (const r of scanRoots) walk(r);
const importsOf = (file) => {
  const src = fs.readFileSync(file, "utf8");
  const out = [];
  for (const m of src.matchAll(/(?:from\s+|import\s*\(\s*|require\s*\(\s*)["'](\.{1,2}\/[^"']+)["']/g)) {
    out.push(path.posix.normalize(path.posix.join(path.posix.dirname(file), m[1].replace(/\?.*$/, ""))));
  }
  return out;
};
const graph = new Map(codeFiles.map((f) => [f, importsOf(f)]));
const gone = new Set();
const exts = ["", ".ts", ".tsx", ".js", ".mjs", ".cjs", "/index.ts", "/index.tsx", "/index.js"];
const hits = (target) =>
  (removedDirs.some((d) => target === d.slice(0, -1) || target.startsWith(d)) &&
    !exts.some((x) => fs.existsSync(path.join(root, target + x)))) ||
  [...gone].some((g) => g === target || g.replace(/\.(m?[jt]sx?|cjs)$/, "") === target || g === `${target}/index.ts`);
let grew = true;
while (grew) {
  grew = false;
  for (const [file, imports] of graph) {
    if (gone.has(file) || !imports.some(hits)) continue;
    if (!removable(file)) {
      console.error(`${file} imports Android app code, and it is part of the desktop app. Stopping.`);
      process.exit(1);
    }
    gone.add(file);
    grew = true;
  }
}
for (const f of gone) fs.rmSync(path.join(root, f), { force: true });
for (const [name, cmd] of Object.entries(pkg.scripts ?? {})) {
  if ([...gone].some((f) => cmd.includes(f))) {
    delete pkg.scripts[name];
    removed++;
  }
}
console.log(`Desktop: removed ${gone.size} script file(s) that import the Android app.`);
removed += pruneScriptCalls(pkg.scripts);
pkg.name = pkg.name ?? "openbot";
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");

// Keep upstream's pinned versions: bun only drops what the removed workspaces used.
const lock = () =>
  execFileSync("bun", ["install", "--lockfile-only", "--ignore-scripts"], { cwd: root, stdio: "inherit" });
lock();

// Patches for packages only the Android app used would print warnings on every
// install, so drop those patches and their files.
const lockText = fs.readFileSync(path.join(root, "bun.lock"), "utf8");
let removedPatches = 0;
for (const spec of Object.keys(pkg.patchedDependencies ?? {})) {
  if (!lockText.includes(`["${spec}",`)) {
    fs.rmSync(path.join(root, pkg.patchedDependencies[spec]), { force: true });
    delete pkg.patchedDependencies[spec];
    removedPatches++;
  }
}
if (removedPatches) {
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");
  lock();
}
console.log(`Desktop: removed ${removed} script(s) and ${removedPatches} patch(es) that only the Android app used.`);
