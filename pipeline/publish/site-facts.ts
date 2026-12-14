// Prints the home-page facts the site computes (lib/data/facts.ts) from public-data/<set>, as JSON.
import { join } from "node:path";
import { readDataSet } from "../../lib/data/load";
import { accessFacts } from "../../lib/data/facts";

const dir = process.argv[2] ?? join(process.cwd(), "public-data", "live");
console.log(JSON.stringify(accessFacts(readDataSet(dir))));
