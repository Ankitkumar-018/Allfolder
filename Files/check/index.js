const fs = require("fs");

if (!fs.existsSync("data1.txt") || !fs.existsSync("data2.txt")) {
  console.error("data1.txt aur data2.txt dono files honi chahiye!");
  process.exit(1);
}

const raw1 = fs.readFileSync("data1.txt", "utf8");
const raw2 = fs.readFileSync("data2.txt", "utf8");

function parseEntries(raw) {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const parts = line.split("\t").map((p) => p.trim());
      if (parts.length < 2) return null;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i;
      const [a, b] = parts;
      if (emailRegex.test(a)) return { email: a.toLowerCase(), name: b };
      if (emailRegex.test(b)) return { email: b.toLowerCase(), name: a };
      return null;
    })
    .filter(Boolean);
}

function findDuplicatesWithin(entries) {
  const seen = {};
  const dupes = [];
  for (const e of entries) {
    if (seen[e.email] && !dupes.find((d) => d.email === e.email)) dupes.push(e);
    seen[e.email] = true;
  }
  return dupes;
}

function findExtra(base, compare) {
  const baseEmails = new Set(base.map((e) => e.email));
  const seen = new Set();
  return compare.filter((e) => {
    if (!baseEmails.has(e.email) && !seen.has(e.email)) {
      seen.add(e.email);
      return true;
    }
    return false;
  });
}

const list1 = parseEntries(raw1);
const list2 = parseEntries(raw2);

const dupes1    = findDuplicatesWithin(list1);
const dupes2    = findDuplicatesWithin(list2);
const extraIn2  = findExtra(list1, list2);
const extraIn1  = findExtra(list2, list1);

const lines = [];
lines.push("=".repeat(60));
lines.push("  COMPARISON REPORT");
lines.push("=".repeat(60));
lines.push(`  List 1 total entries : ${list1.length}`);
lines.push(`  List 2 total entries : ${list2.length}`);
lines.push("=".repeat(60));

lines.push("\n[1] EXTRA in List 2 (not in List 1)");
lines.push("-".repeat(40));
if (extraIn2.length === 0) lines.push("  None");
else extraIn2.forEach((e, i) => lines.push(`  ${i + 1}. ${e.name} — ${e.email}`));

lines.push("\n[2] EXTRA in List 1 (not in List 2)");
lines.push("-".repeat(40));
if (extraIn1.length === 0) lines.push("  None");
else extraIn1.forEach((e, i) => lines.push(`  ${i + 1}. ${e.name} — ${e.email}`));

lines.push("\n[3] DUPLICATES within List 1");
lines.push("-".repeat(40));
if (dupes1.length === 0) lines.push("  None");
else dupes1.forEach((e, i) => lines.push(`  ${i + 1}. ${e.name} — ${e.email}`));

lines.push("\n[4] DUPLICATES within List 2");
lines.push("-".repeat(40));
if (dupes2.length === 0) lines.push("  None");
else dupes2.forEach((e, i) => lines.push(`  ${i + 1}. ${e.name} — ${e.email}`));

lines.push("\n" + "=".repeat(60));

const output = lines.join("\n");
fs.writeFileSync("checkdata.txt", output, "utf8");
console.log(output);
console.log("\nSaved → checkdata.txt");
