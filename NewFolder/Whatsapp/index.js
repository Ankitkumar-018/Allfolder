require("dotenv").config();
const puppeteer = require("puppeteer");
const { getStudentsFromSheet, updateStatus } = require("./sheets");
const path = require("path");

// ─── Config ───────────────────────────────────────────────────────────────────
const SESSION_DIR = path.join(__dirname, "whatsapp_session");
const DELAY_BETWEEN_MESSAGES = parseInt(process.env.MSG_DELAY_MS) || 5000;
const MESSAGE_LOAD_TIMEOUT = 30000;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sanitizeNumber(raw) {
  let num = raw.replace(/[^\d]/g, "");
  // Auto-add India country code if exactly 10 digits
  if (num.length === 10) num = "91" + num;
  return num;
}

function isValidNumber(num) {
  return /^\d{10,15}$/.test(num);
}

// ─── Message Template ─────────────────────────────────────────────────────────
function buildMessage(student) {
  return (
    `Dear ${student.name},\n\n` +
    `Welcome to the Himshikhar 2026 - Summer Residential Program at IIT Mandi × Masai School 🚀\n\n` +
    `Please join the official WhatsApp community for all important announcements, schedules, session updates, and program communications:\n\n` +
    `Link: ${student.link}\n\n` +
    `We request you to stay active in the community and keep notifications ON so you do not miss any important updates.\n\n` +
    `Please ignore this message if you have already joined the community.\n\n` +
    `Warm regards,\n` +
    `Team Himshikhar 2026`
  );
}

// ─── WhatsApp Login ───────────────────────────────────────────────────────────

async function waitForLogin(page) {
  console.log("⏳ Waiting for WhatsApp Web to load...");

  await page.waitForFunction(
    () => {
      const qr = document.querySelector("canvas[aria-label='Scan this QR code to link a device']");
      const chatList = document.querySelector('[data-testid="chat-list"]');
      const side = document.querySelector("#side");
      return qr || chatList || side;
    },
    { timeout: 120000 }
  );

  const isLoggedIn = await page.evaluate(() => {
    return !!(
      document.querySelector('[data-testid="chat-list"]') ||
      document.querySelector("#side")
    );
  });

  if (!isLoggedIn) {
    console.log("📱 Please scan the QR code with your WhatsApp mobile app...");
    await page.waitForSelector('[data-testid="chat-list"], #side', {
      timeout: 120000,
    });
  }

  console.log("✅ WhatsApp Logged In\n");
}

// Multiple selectors to try for the compose box (WhatsApp changes these often)
const INPUT_SELECTORS = [
  '[data-testid="conversation-compose-box-input"]',
  'div[contenteditable="true"][data-tab="10"]',
  'div[contenteditable="true"][data-tab="1"]',
  'footer div[contenteditable="true"]',
  '[aria-label="Type a message"]',
  '[title="Type a message"]',
  'div[contenteditable="true"]',
];

// Only the specific "phone number not on WhatsApp" confirmation popup
const ERROR_POPUP_SELECTORS = [
  '[data-testid="popup-controls-ok"]',
];

async function findInputBox(page) {
  for (const sel of INPUT_SELECTORS) {
    const el = await page.$(sel);
    if (el) return { el, sel };
  }
  return null;
}

async function waitForChatReady(page, timeout = 45000) {
  await page.waitForFunction(
    (inputSels, errorSels) => {
      const hasInput = inputSels.some((s) => !!document.querySelector(s));
      const hasError = errorSels.some((s) => !!document.querySelector(s));
      return hasInput || hasError;
    },
    { timeout },
    INPUT_SELECTORS,
    ERROR_POPUP_SELECTORS
  );
}

// ─── Send Message ─────────────────────────────────────────────────────────────

async function sendMessage(page, student, failedList) {
  const rawNumber = sanitizeNumber(student.number);

  if (!isValidNumber(rawNumber)) {
    const reason = "Invalid number format";
    console.log(`⚠️  Skipping ${student.name} — ${reason}: "${student.number}"`);
    failedList.push({ ...student, reason });
    await updateStatus(student.rowNumber, "Failed ❌ - Invalid number").catch(() => {});
    return;
  }

  const text = buildMessage(student);
  const encodedText = encodeURIComponent(text);
  const url = `https://web.whatsapp.com/send?phone=${rawNumber}&text=${encodedText}`;

  console.log(`📤 Sending Message → ${student.name} (${rawNumber})`);

  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: MESSAGE_LOAD_TIMEOUT });

    // WhatsApp sometimes shows a "Continue to chat" modal — dismiss it first
    await sleep(2000);
    const continueBtn = await page.$('[data-testid="continue-chat-compose"]');
    if (continueBtn) {
      await continueBtn.click();
      await sleep(1500);
    }

    // Wait for compose box OR invalid-number error popup
    await waitForChatReady(page, 45000);
    await sleep(1000);

    // Check for "phone number not on WhatsApp" popup (specific testid only)
    for (const sel of ERROR_POPUP_SELECTORS) {
      const popup = await page.$(sel);
      if (popup) {
        const reason = "Not on WhatsApp";
        console.log(`❌ Failed Message → ${student.name} — ${reason}`);
        failedList.push({ ...student, reason });
        await updateStatus(student.rowNumber, "Failed ❌ - Not on WhatsApp");
        await popup.click().catch(() => {});
        return;
      }
    }

    const found = await findInputBox(page);
    if (!found) {
      throw new Error("Compose box not found — WhatsApp layout may have changed");
    }

    // Click to focus, but don't type anything — text is already pre-filled from URL
    await found.el.click();
    await sleep(500);

    // Move cursor to end so Enter sends (not inserts a newline mid-message)
    await page.keyboard.press("End");
    await sleep(300);
    await page.keyboard.press("Enter");
    await sleep(2500);

    console.log(`✅ Message Sent → ${student.name}`);
    await updateStatus(student.rowNumber, "Sent ✅");
  } catch (err) {
    console.log(`❌ Failed Message → ${student.name} — ${err.message}`);
    failedList.push({ ...student, reason: err.message });
    await updateStatus(student.rowNumber, "Failed ❌ - " + err.message.slice(0, 60)).catch(() => {});
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  let students;
  try {
    students = await getStudentsFromSheet();
  } catch (err) {
    console.error("❌ Could not fetch sheet data:", err.message);
    process.exit(1);
  }

  if (students.length === 0) {
    console.log("No students to message. Exiting.");
    return;
  }

  const browser = await puppeteer.launch({
    headless: false,
    userDataDir: SESSION_DIR,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-accelerated-2d-canvas",
      "--no-first-run",
      "--no-zygote",
    ],
    defaultViewport: null,
  });

  const page = await browser.newPage();
  page.setDefaultTimeout(MESSAGE_LOAD_TIMEOUT);

  await page.goto("https://web.whatsapp.com", { waitUntil: "networkidle2" });
  await waitForLogin(page);

  const failedList = [];

  for (let i = 0; i < students.length; i++) {
    const student = students[i];
    console.log(`\n[${i + 1}/${students.length}] ─────────────────────────`);
    await sendMessage(page, student, failedList);

    if (i < students.length - 1) {
      console.log(`⏱  Waiting ${DELAY_BETWEEN_MESSAGES / 1000}s before next message...`);
      await sleep(DELAY_BETWEEN_MESSAGES);
    }
  }

  // ─── Summary ────────────────────────────────────────────────────────────────
  const sentCount = students.length - failedList.length;
  console.log("\n═══════════════════════════════════════");
  console.log("📊 SUMMARY");
  console.log(`   Total    : ${students.length}`);
  console.log(`   Sent     : ${sentCount}`);
  console.log(`   Failed   : ${failedList.length}`);

  if (failedList.length > 0) {
    console.log("\n❌ Failed Messages:");
    failedList.forEach((f) => {
      console.log(`   • ${f.name} (${f.number}) — ${f.reason}`);
    });
  }

  console.log("═══════════════════════════════════════\n");
  await browser.close();
}

main().catch((err) => {
  console.error("💥 Unexpected error:", err);
  process.exit(1);
});
