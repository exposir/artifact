import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcRoot = path.join(root, "src");
const gatedModuleRoots = ["engine", "shared"].map((name) => path.join(srcRoot, name));
const protocol = "[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md";
const bannedMarkers = ["@ts-ignore", "@ts-nocheck", "eslint-disable"];
const legacyJsRoots = new Set(["audio", "scenes", "transitions"]);
const sourceExtensions = new Set([".ts", ".js", ".mjs", ".cjs", ".tsx", ".jsx", ".css", ".html"]);

function walk(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? [fullPath, ...walk(fullPath)] : [fullPath];
  });
}

function relative(file) {
  return path.relative(root, file).split(path.sep).join("/");
}

function fail(errors, message) {
  errors.push(message);
}

const allSrcEntries = walk(srcRoot);
const allSrcFiles = allSrcEntries.filter((entry) => fs.statSync(entry).isFile());
const tsFiles = allSrcFiles.filter((file) => file.endsWith(".ts"));
const errors = { lineLimits: [], l3Headers: [], l2Maps: [], bypassMarkers: [] };

for (const file of tsFiles) {
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/).length;
  if (lines > 800) fail(errors.lineLimits, `${relative(file)} has ${lines} lines`);
}

const tsDirectories = new Set(tsFiles.map((file) => path.dirname(file)));
for (const file of allSrcFiles.filter((entry) => entry.endsWith(".js"))) {
  const relativeFile = path.relative(srcRoot, file);
  const topLevelRoot = relativeFile.split(path.sep)[0];
  const isLegacyProtected =
    relativeFile === "main.js" ||
    (legacyJsRoots.has(topLevelRoot) && relativeFile.includes(path.sep));
  if (tsDirectories.has(path.dirname(file)) || !isLegacyProtected) {
    fail(errors.lineLimits, `${relative(file)} is a JavaScript source file`);
  }
}

for (const file of tsFiles) {
  const head = fs.readFileSync(file, "utf8").split(/\r?\n/).slice(0, 20).join("\n");
  for (const tag of ["[INPUT]:", "[OUTPUT]:", "[POS]:", protocol]) {
    if (!head.includes(tag)) fail(errors.l3Headers, `${relative(file)} lacks ${tag}`);
  }
}

const gatedDirectories = new Set();
for (const directory of tsDirectories) gatedDirectories.add(directory);
for (const moduleRoot of gatedModuleRoots) {
  if (!fs.existsSync(moduleRoot)) continue;
  gatedDirectories.add(moduleRoot);
  for (const entry of walk(moduleRoot)) {
    if (fs.statSync(entry).isDirectory()) gatedDirectories.add(entry);
  }
}
if (tsFiles.some((file) => path.dirname(file) === srcRoot)) gatedDirectories.add(srcRoot);

for (const directory of [...gatedDirectories].sort()) {
  const agentFile = path.join(directory, "AGENTS.md");
  if (!fs.existsSync(agentFile)) {
    fail(errors.l2Maps, `${relative(directory)}/AGENTS.md is missing`);
    continue;
  }
  const content = fs.readFileSync(agentFile, "utf8");
  if (!content.includes(protocol)) fail(errors.l2Maps, `${relative(agentFile)} lacks protocol marker`);
  if (!/^parent:\s+\S+/m.test(content)) fail(errors.l2Maps, `${relative(agentFile)} lacks parent`);

  const memberStart = content.indexOf("members:");
  if (memberStart < 0) {
    fail(errors.l2Maps, `${relative(agentFile)} lacks members`);
    continue;
  }
  const memberText = content.slice(memberStart + "members:".length).split(protocol)[0];
  const declared = memberText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.match(/^([^:\s]+):\s+/)?.[1])
    .filter(Boolean);
  const actual = fs
    .readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.name !== "AGENTS.md")
    .map((entry) => (entry.isDirectory() ? `${entry.name}/` : entry.name))
    .sort();
  const declaredSorted = [...new Set(declared)].sort();

  for (const name of actual) {
    if (!declaredSorted.includes(name)) fail(errors.l2Maps, `${relative(agentFile)} omits ${name}`);
  }
  for (const name of declaredSorted) {
    if (!actual.includes(name)) fail(errors.l2Maps, `${relative(agentFile)} declares ghost ${name}`);
  }
  if (declared.length !== declaredSorted.length) {
    fail(errors.l2Maps, `${relative(agentFile)} contains duplicate members`);
  }
}

for (const file of allSrcFiles.filter((entry) => sourceExtensions.has(path.extname(entry)))) {
  const content = fs.readFileSync(file, "utf8");
  for (const marker of bannedMarkers) {
    if (content.includes(marker)) fail(errors.bypassMarkers, `${relative(file)} contains ${marker}`);
  }
}

const sections = [
  ["lineLimits", "Line limits and JavaScript residue"],
  ["l3Headers", "L3 headers"],
  ["l2Maps", "L2 maps"],
  ["bypassMarkers", "Bypass markers"],
];

let failed = false;
for (const [key, label] of sections) {
  if (errors[key].length === 0) {
    console.log(`PASS ${label}`);
    continue;
  }
  failed = true;
  console.error(`FAIL ${label}`);
  for (const message of errors[key]) console.error(`  - ${message}`);
}

if (failed) process.exit(1);
console.log(`PASS ${tsFiles.length} TypeScript files across ${gatedDirectories.size} GEB directories`);
