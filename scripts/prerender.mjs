// Puts the page's text into dist/index.html, so it reads without JavaScript and in search engines.
import { readFile, rm, writeFile } from "node:fs/promises";

const { html } = await import(new URL("../.prerender/prerender.js", import.meta.url));
const file = new URL("../dist/index.html", import.meta.url);
const page = await readFile(file, "utf8");
const marker = '<div id="root"></div>';
if (!page.includes(marker)) throw new Error("dist/index.html has no empty root");
const text = html();
// A path from the domain root breaks on GitHub Pages, where the site lives in a folder.
const rooted = text.match(/(?:src|href)="\/[^"]*"/);
if (rooted) throw new Error(`Use a relative path (put the file in public/): ${rooted[0]}`);
await writeFile(file, page.replace(marker, () => `<div id="root">${text}</div>`));
await rm(new URL("../.prerender", import.meta.url), { recursive: true });
