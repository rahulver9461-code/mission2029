import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import ts from "typescript";

const rootDir = process.cwd();
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "upsc2029-tests-"));

const filesToCompile = [
  "src/lib/types.ts",
  "src/lib/utils.ts",
  "src/data/ncert.ts",
  "src/data/lectures.ts",
  "src/data/subjects.ts",
  "src/data/mcqs.ts",
  "src/data/curriculum.ts",
  "src/data/seed.ts",
  "src/lib/storage.ts",
  "tests/core.test.ts",
];

function rewriteImports(code, srcFile) {
  return code
    .replace(/from\s+["']@\/([^"']+)["']/g, (_m, p) => {
      const target = path.join(rootDir, "src", p);
      let rel = path.relative(path.dirname(srcFile), target).replace(/\\/g, "/");
      if (!rel.startsWith(".")) rel = "./" + rel;
      return `from "${rel}.js"`;
    })
    .replace(/from\s+["'](\.\.?\/[^"']+?)\.ts["']/g, (_m, p) => `from "${p}.js"`)
    .replace(/from\s+["'](\.\.?\/[^"']+?)["']/g, (match, p) => {
      if (p.endsWith(".js") || p.startsWith("node:")) return match;
      return `from "${p}.js"`;
    });
}

fs.writeFileSync(path.join(outDir, "package.json"), JSON.stringify({ type: "module" }));

for (const rel of filesToCompile) {
  const srcPath = path.join(rootDir, rel);
  const sourceText = fs.readFileSync(srcPath, "utf8");
  const transpiled = ts.transpileModule(sourceText, {
    fileName: srcPath,
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const rewritten = rewriteImports(transpiled.outputText, srcPath);
  const destPath = path.join(outDir, rel.replace(/\.ts$/, ".js"));
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, rewritten, "utf8");
}

const testFile = path.join(outDir, "tests/core.test.js");
const res = spawnSync(process.execPath, ["--test", testFile], { stdio: "inherit" });
fs.rmSync(outDir, { recursive: true, force: true });
process.exit(res.status ?? 1);
