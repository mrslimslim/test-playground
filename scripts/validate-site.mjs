import { access, readFile, stat } from "node:fs/promises";
import { constants } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isTestMode = process.argv.includes("--test");

const requiredFiles = [
  "index.html",
  "styles.css",
  "main.js",
  "assets/astra-hero.svg",
  "assets/product-laptop.svg",
  "assets/product-phone.svg",
  "assets/product-watch.svg",
  "assets/product-tablet.svg",
  "assets/studio-display.svg"
];

const checks = [];

const fail = (message) => {
  checks.push({ ok: false, message });
};

const pass = (message) => {
  checks.push({ ok: true, message });
};

const exists = async (relativePath) => {
  const absolutePath = path.join(root, relativePath);
  try {
    await access(absolutePath, constants.R_OK);
    const info = await stat(absolutePath);
    if (!info.isFile()) {
      fail(`${relativePath} is not a file`);
      return false;
    }
    pass(`${relativePath} exists`);
    return true;
  } catch {
    fail(`${relativePath} is missing`);
    return false;
  }
};

const read = (relativePath) => readFile(path.join(root, relativePath), "utf8");

const collectIds = (html) => {
  const ids = new Map();
  for (const match of html.matchAll(/\sid=["']([^"']+)["']/g)) {
    ids.set(match[1], (ids.get(match[1]) ?? 0) + 1);
  }
  return ids;
};

const validateLocalReferences = async (html) => {
  const refs = [...html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)].map((match) => match[1]);
  const localFiles = refs.filter((ref) => {
    if (ref.startsWith("#")) return false;
    if (/^[a-z]+:/i.test(ref)) return false;
    return true;
  });

  for (const ref of localFiles) {
    const target = ref.split("#")[0].split("?")[0];
    if (await exists(target)) {
      pass(`${ref} resolves`);
    }
  }
};

const validateAnchorTargets = (html) => {
  const ids = collectIds(html);
  const anchorRefs = [...html.matchAll(/\shref=["']#([^"']+)["']/g)].map((match) => match[1]);

  for (const [id, count] of ids) {
    if (count > 1) fail(`duplicate id "${id}"`);
  }

  for (const target of anchorRefs) {
    if (!ids.has(target)) fail(`missing anchor target #${target}`);
  }

  if (![...ids.values()].some((count) => count > 1)) {
    pass("ids are unique");
  }

  if (anchorRefs.every((target) => ids.has(target))) {
    pass("anchor targets resolve");
  }
};

const validateImages = (html) => {
  const images = [...html.matchAll(/<img\b[^>]*>/g)];
  if (images.length === 0) {
    fail("page should include visual image assets");
    return;
  }

  const missingAlt = images.filter((match) => !/\salt=["'][^"']+["']/.test(match[0]));
  if (missingAlt.length > 0) {
    fail("all images need non-empty alt text");
  } else {
    pass("all images include alt text");
  }
};

const validateNoDebugCode = (contentsByFile) => {
  const debugPattern = /\b(console\.log|debugger)\b|TODO:/;
  for (const [file, contents] of Object.entries(contentsByFile)) {
    if (debugPattern.test(contents)) {
      fail(`${file} contains debug code or TODO markers`);
    } else {
      pass(`${file} has no debug code`);
    }
  }
};

const validateRequiredMarkup = (html) => {
  const markupChecks = [
    [/<html\s+lang=["']zh-CN["']>/, "html lang is set"],
    [/<meta\s+name=["']viewport["']/, "viewport meta is present"],
    [/<main\s+id=["']main["']\s+tabindex=["']-1["']>/, "main landmark supports skip focus"],
    [/class=["']skip-link["']\s+href=["']#main["']/, "skip link points to main"],
    [/<nav\b[^>]*aria-label=["']主导航["']/, "primary nav has an accessible label"],
    [/<section\b[^>]*aria-labelledby=/, "sections use labelled headings"]
  ];

  for (const [pattern, message] of markupChecks) {
    if (pattern.test(html)) pass(message);
    else fail(message);
  }
};

const validateStyles = (css) => {
  const styleChecks = [
    [/@media\s*\(max-width:\s*900px\)/, "tablet breakpoint is present"],
    [/@media\s*\(max-width:\s*560px\)/, "mobile breakpoint is present"],
    [/grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/, "desktop product grid is defined"],
    [/grid-template-columns:\s*1fr/, "mobile single-column layout is defined"],
    [/prefers-reduced-motion:\s*reduce/, "reduced-motion preference is handled"],
    [/overflow-x:\s*clip/, "horizontal overflow is clipped at the page level"]
  ];

  for (const [pattern, message] of styleChecks) {
    if (pattern.test(css)) pass(message);
    else fail(message);
  }
};

const validateJavaScriptSyntax = () => {
  const result = spawnSync(process.execPath, ["--check", path.join(root, "main.js")], {
    encoding: "utf8"
  });

  if (result.status === 0) {
    pass("main.js syntax check passed");
  } else {
    fail(`main.js syntax check failed: ${result.stderr.trim()}`);
  }
};

for (const file of requiredFiles) {
  await exists(file);
}

const html = await read("index.html");
const css = await read("styles.css");
const js = await read("main.js");

validateRequiredMarkup(html);
validateImages(html);
validateAnchorTargets(html);
await validateLocalReferences(html);
validateNoDebugCode({ "index.html": html, "styles.css": css, "main.js": js });
validateStyles(css);
validateJavaScriptSyntax();

if (isTestMode) {
  const sectionCount = (html.match(/<section\b/g) ?? []).length;
  if (sectionCount >= 5) pass("page contains the expected major sections");
  else fail("page should contain at least five major sections");

  if (/product-grid/.test(html) && /studio-band/.test(html)) {
    pass("product lineup and studio band are present");
  } else {
    fail("product lineup and studio band are required");
  }
}

const failed = checks.filter((check) => !check.ok);
for (const check of checks) {
  const prefix = check.ok ? "ok" : "not ok";
  console.log(`${prefix} - ${check.message}`);
}

if (failed.length > 0) {
  console.error(`\n${failed.length} validation check(s) failed.`);
  process.exit(1);
}

console.log(`\n${checks.length} validation check(s) passed.`);
