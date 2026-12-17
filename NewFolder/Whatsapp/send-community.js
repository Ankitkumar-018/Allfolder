require("dotenv").config();
const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");

// ─── Config ───────────────────────────────────────────────────────────────────

const CSV_FILE = process.argv[2] || process.env.CSV_FILE;
const SESSION_DIR = path.join(__dirname, "whatsapp_session");
const DELAY_BETWEEN_MESSAGES = parseInt(process.env.MSG_DELAY_MS) || 5000;
const MESSAGE_LOAD_TIMEOUT = 30000;

if (!CSV_FILE) {
  console.error("❌ Please provide a CSV file path.");
  console.error("   Usage: node send-community.js exports/students.csv");
  process.exit(1);
}

if (!fs.existsSync(CSV_FILE)) {
  console.error(`❌ File not found: ${CSV_FILE}`);
  process.exit(1);
}

// ─── CSV helpers ──────────────────────────────────────────────────────────────

function parseCSV(content) {
  const lines = content.trim().split("\n");
  const headers = splitLine(lines[0]);
  return lines.slice(1).map((line) => {
    const fields = splitLine(line);
    const obj = {};
    headers.forEach((h, i) => (obj[h.trim()] = (fields[i] || "").trim()));
    return obj;
  });
}

function splitLine(line) {
  const fields = [];
  let cur = "";
  let inQ = false;
  for (const ch of line) {
    if (ch === '"') { inQ = !inQ; }
    else if (ch === "," && !inQ) { fields.push(cur); cur = ""; }
    else { cur += ch; }
  }
  fields.push(cur);
  return fields;
}

function writeCSV(filePath, rows) {
  const headers = ["Name", "Number", "Link", "Status"];
  const lines = [
    headers.join(","),
    ...rows.map((r) =>
      headers
        .map((h) => {
          const v = r[h] || "";
          return v.includes(",") || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v;
        })
        .join(",")
    ),
  ];
  fs.writeFileSync(filePath, lines.join("\n"), "utf-8");
}

// ─── Message Template ─────────────────────────────────────────────────────────

function buildMessage(name, link) {
  return (
    `Dear ${name},\n\n` +
    `Welcome to the Himshikhar 2026 - Summer Residential Program at IIT Mandi × Masai School 🚀\n\n` +
    `Please join the official WhatsApp community for all important announcements, schedules, session updates, and program communications:\n\n` +
    `Link: ${link}\n\n` +
    `We request you to stay active in the community and keep notifications ON so you do not miss any important updates.\n\n` +
    `Please ignore this message if you have already joined the community.\n\n` +
    `Warm regards,\n` +
    `Team Himshikhar 2026`
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function sanitizeNumber(raw) {
  let num = raw.replace(/[^\d]/g, "");
  if (num.length === 10) num = "91" + num;
  return num;
}

function isValidNumber(num) {
  return /^\d{10,15}$/.test(num);
}

// ─── WhatsApp Login ───────────────────────────────────────────────────────────

async function waitForLogin(page) {
  console.log("⏳ Waiting for WhatsApp Web to load...");
  await page.waitForFunction(
    () => {
      const qr = document.querySelector("canvas[aria-label='Scan this QR code to link a device']");
      const side = document.querySelector("#side");
      return qr || side;
    },
    { timeout: 120000 }
  );

  const isLoggedIn = await page.evaluate(() => !!document.querySelector("#side"));
  if (!isLoggedIn) {
    console.log("📱 Please scan the QR code with your WhatsApp mobile app...");
    await page.waitForSelector("#side", { timeout: 120000 });
  }
  console.log("✅ WhatsApp Logged In\n");
}

const INPUT_SELECTORS = [
  '[data-testid="conversation-compose-box-input"]',
  'div[contenteditable="true"][data-tab="10"]',
  'div[contenteditable="true"][data-tab="1"]',
  'footer div[contenteditable="true"]',
  '[aria-label="Type a message"]',
  'div[contenteditable="true"]',
];

const ERROR_POPUP_SELECTORS = ['[data-testid="popup-controls-ok"]'];

async function findInputBox(page) {
  for (const sel of INPUT_SELECTORS) {
    const el = await page.$(sel);
    if (el) return { el, sel };
  }
  return null;
}

// ─── Send One Message ─────────────────────────────────────────────────────────

async function sendMessage(page, row) {
  const rawNumber = sanitizeNumber(row.Number);

  if (!isValidNumber(rawNumber)) {
    console.log(`⚠️  Skipping ${row.Name} — invalid number: "${row.Number}"`);
    row.Status = "Failed ❌ - Invalid number";
    return;
  }

  if (!row.Link || !row.Link.startsWith("http")) {
    console.log(`⚠️  Skipping ${row.Name} — missing or invalid link`);
    row.Status = "Failed ❌ - Missing link";
    return;
  }

  const text = buildMessage(row.Name, row.Link);
  const url = `https://web.whatsapp.com/send?phone=${rawNumber}&text=${encodeURIComponent(text)}`;

  console.log(`📤 Sending → ${row.Name} (${rawNumber})`);

  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: MESSAGE_LOAD_TIMEOUT });

    await sleep(2000);
    const continueBtn = await page.$('[data-testid="continue-chat-compose"]');
    if (continueBtn) { await continueBtn.click(); await sleep(1500); }

    await page.waitForFunction(
      (inputSels, errSels) =>
        inputSels.some((s) => !!document.querySelector(s)) ||
        errSels.some((s) => !!document.querySelector(s)),
      { timeout: 45000 },
      INPUT_SELECTORS,
      ERROR_POPUP_SELECTORS
    );

    await sleep(1000);

    for (const sel of ERROR_POPUP_SELECTORS) {
      const popup = await page.$(sel);
      if (popup) {
        console.log(`❌ Failed → ${row.Name} — Not on WhatsApp`);
        row.Status = "Failed ❌ - Not on WhatsApp";
        await popup.click().catch(() => {});
        return;
      }
    }

    const found = await findInputBox(page);
    if (!found) throw new Error("Compose box not found");

    await found.el.click();
    await sleep(500);
    await page.keyboard.press("End");
    await sleep(300);
    await page.keyboard.press("Enter");
    await sleep(2500);

    console.log(`✅ Sent → ${row.Name}`);
    row.Status = "Sent ✅";
  } catch (err) {
    console.log(`❌ Failed → ${row.Name} — ${err.message}`);
    row.Status = `Failed ❌ - ${err.message.slice(0, 60)}`;
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const content = fs.readFileSync(CSV_FILE, "utf-8");
  const rows = parseCSV(content);

  const pending = rows.filter((r) => r.Status !== "Sent ✅");
  const skipped = rows.length - pending.length;

  console.log(`📊 Loaded ${rows.length} row(s) from ${CSV_FILE}`);
  if (skipped > 0) console.log(`⏭  Skipping ${skipped} already-sent row(s)\n`);
  if (pending.length === 0) { console.log("Nothing to send. All rows already sent."); return; }

  const browser = await puppeteer.launch({
    headless: false,
    userDataDir: SESSION_DIR,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--no-first-run",
      "--no-zygote",
    ],
    defaultViewport: null,
  });

  const page = await browser.newPage();
  page.setDefaultTimeout(MESSAGE_LOAD_TIMEOUT);

  await page.goto("https://web.whatsapp.com", { waitUntil: "networkidle2" });
  await waitForLogin(page);

  let sent = 0;
  const failed = [];

  for (let i = 0; i < pending.length; i++) {
    const row = pending[i];
    console.log(`\n[${i + 1}/${pending.length}] ─────────────────────────`);
    await sendMessage(page, row);

    // Save CSV after every message so progress is never lost
    writeCSV(CSV_FILE, rows);

    if (row.Status === "Sent ✅") {
      sent++;
    } else {
      failed.push(row);
    }

    if (i < pending.length - 1) {
      console.log(`⏱  Waiting ${DELAY_BETWEEN_MESSAGES / 1000}s...`);
      await sleep(DELAY_BETWEEN_MESSAGES);
    }
  }

  console.log("\n═══════════════════════════════════════");
  console.log("📊 SUMMARY");
  console.log(`   Total    : ${pending.length}`);
  console.log(`   Sent     : ${sent}`);
  console.log(`   Failed   : ${failed.length}`);
  if (failed.length > 0) {
    console.log("\n❌ Failed:");
    failed.forEach((r) => console.log(`   • ${r.Name} (${r.Number}) — ${r.Status}`));
  }
  console.log("═══════════════════════════════════════\n");

  await browser.close();
}

main().catch((err) => {
  console.error("💥 Unexpected error:", err);
  process.exit(1);
});
