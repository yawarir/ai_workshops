import { mkdirSync, writeFileSync, cpSync } from "node:fs";
import { resolve } from "node:path";
import { initialSlides } from "../src/data/workshop";
import { composition, wrapper } from "../src/presentation";
const dir = resolve(process.argv[2] || ".hyperframes/deck");
mkdirSync(dir, { recursive: true });
cpSync("public/vendor", resolve(dir, "vendor"), { recursive: true });
cpSync("public/fonts", resolve(dir, "fonts"), { recursive: true });
cpSync("public/slide-interactions.js", resolve(dir, "slide-interactions.js"));
writeFileSync(resolve(dir, "index.html"), composition(initialSlides, "./"));
writeFileSync(
  resolve(dir, "presentation.html"),
  wrapper(initialSlides, "index.html", "./"),
);
console.log(`HyperFrames source: ${dir}/index.html`);
