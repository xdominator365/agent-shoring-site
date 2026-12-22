// Puts the page's text into dist/index.html, so it reads without JavaScript and in search engines.
import { readFile, rm, writeFile } from "node:fs/promises";

const { html } = await import(new URL("../.prerender/prerender.js", import.meta.url));
const file = new URL("../dist/index.html", import.meta.url);
const page = await readFile(file, "utf8");
const marker = '<div id="root"></div>';
if (!page.includes(marker)) throw new Error("dist/index.html has no empty root");
await writeFile(file, page.replace(marker, () => `<div id="root">${html()}</div>`));
await rm(new URL("../.prerender", import.meta.url), { recursive: true });
