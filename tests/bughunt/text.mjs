import { readFileSync } from "node:fs";
const html = readFileSync(process.argv[2], "utf8");
const t = html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g,"&").replace(/&#x27;/g,"'").replace(/\s+/g, " ");
console.log(t.slice(+(process.argv[3] ?? 0), +(process.argv[4] ?? 3000)));
