// Checks public-data/<set> against the site's own zod contract (read-only import of lib/data/load).
import { join } from "node:path";
import { readDataSet } from "../../lib/data/load";

const dir = process.argv[2] ?? join(process.cwd(), "public-data", "live");
const data = readDataSet(dir);
console.log(
  `OK ${dir}: ${data.districts.length} districts, ${data.schools.length} schools, ${data.languageNeeds.length} language rows, ` +
    `${data.notices.length} notices, ${data.findings.length} findings`,
);
