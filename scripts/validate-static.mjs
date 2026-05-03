import { access, readFile } from "node:fs/promises";

const requiredFiles = ["index.html", "styles.css"];

await Promise.all(requiredFiles.map((file) => access(file)));

const html = await readFile("index.html", "utf8");
const css = await readFile("styles.css", "utf8");

const checks = [
  [html.includes('<main id="main-content">'), "main landmark is present"],
  [html.includes('href="./styles.css"'), "stylesheet is linked"],
  [html.includes('aria-label="主导航"'), "primary navigation is labelled"],
  [html.match(/<article class="showcase-card/g)?.length === 4, "four showcase cards are present"],
  [css.includes("@media (max-width: 760px)"), "mobile breakpoint is present"],
  [css.includes("overflow-x: hidden"), "horizontal overflow guard is present"]
];

const failures = checks.filter(([passed]) => !passed).map(([, message]) => message);

if (failures.length > 0) {
  console.error("Static validation failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log("Static validation passed.");
