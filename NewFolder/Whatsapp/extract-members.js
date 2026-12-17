/**
 * WhatsApp Community / Group Member Extractor
 * ─────────────────────────────────────────────
 * Uses whatsapp-web.js to pull every participant from a group or community.
 * Exports results as JSON, CSV, and TXT files inside the /exports folder.
 *
 * Usage:
 *   node extract-members.js --list-groups          → list all groups with their IDs
 *   node extract-members.js <GROUP_ID>             → extract members from that group
 *   GROUP_ID=xxx@g.us node extract-members.js      → using .env
 */

require("dotenv").config();
const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const fs = require("fs");
const path = require("path");

// ─── Config ───────────────────────────────────────────────────────────────────

// process.argv = [node, script, arg1, arg2, ...]
const userArgs = process.argv.slice(2);
const LIST_MODE = userArgs.includes("--list-groups");
const ARG = userArgs.find((a) => a !== "--list-groups") || "";
const GROUP_ID_RAW = process.env.GROUP_ID || ARG;

const OUTPUT_DIR = path.join(__dirname, "exports");
const SESSION_DIR = path.join(__dirname, "wwebjs_session");

// ─── Client Setup ─────────────────────────────────────────────────────────────

const client = new Client({
  authStrategy: new LocalAuth({ dataPath: SESSION_DIR }),
  puppeteer: {
    headless: true,
    protocolTimeout: 120000,           // 2 min — getChats() is slow on large accounts
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
    ],
  },
});

// ─── Events ───────────────────────────────────────────────────────────────────

// Show QR code in terminal on first run
client.on("qr", (qr) => {
  console.log("\n📱 Scan this QR code with WhatsApp on your phone:\n");
  qrcode.generate(qr, { small: true });
  console.log("\nWaiting for scan...\n");
});

// Fires once when client is logged in and ready
client.on("ready", async () => {
  console.log("✅ WhatsApp Connected!\n");

  if (LIST_MODE) {
    await listAllGroups();
  } else if (GROUP_ID_RAW) {
    await extractMembers(GROUP_ID_RAW);
  } else {
    printUsage();
    process.exit(0);
  }
});

client.on("authenticated", () => {
  console.log("🔐 Session authenticated — no QR needed next time.\n");
  console.log("⏳ Loading WhatsApp... (this can take 1-2 minutes)");
  let dots = 0;
  const spinner = setInterval(() => {
    process.stdout.write("\r   Initializing" + ".".repeat((dots % 4) + 1) + "   ");
    dots++;
  }, 800);
  client.once("ready", () => clearInterval(spinner));
});

client.on("auth_failure", (msg) => {
  console.error("❌ Authentication failed:", msg);
  process.exit(1);
});

client.on("disconnected", (reason) => {
  console.error("⚠️  Client disconnected:", reason);
  process.exit(1);
});

// ─── List All Groups ──────────────────────────────────────────────────────────

async function listAllGroups() {
  console.log("📋 Loading all your groups and communities...\n");

  const chats = await client.getChats();

  // Filter to only group chats
  const groups = chats.filter((c) => c.isGroup);

  if (groups.length === 0) {
    console.log("No groups found. Make sure you are a member of at least one group.");
    process.exit(0);
  }

  console.log(`Found ${groups.length} group(s):\n`);
  console.log("─".repeat(70));

  groups.forEach((g, i) => {
    const count = g.participants ? g.participants.length : "?";
    console.log(`${String(i + 1).padStart(3)}. ${g.name}`);
    console.log(`      ID         : ${g.id._serialized}`);
    console.log(`      Members    : ${count}`);
    console.log(`      Is Community: ${g.isCommunity || false}`);
    console.log();
  });

  console.log("─".repeat(70));
  console.log(`\nTo extract members, run:`);
  console.log(`  node extract-members.js <GROUP_ID>\n`);

  process.exit(0);
}

// ─── Extract Members ──────────────────────────────────────────────────────────

async function extractMembers(rawId) {
  // Normalize: add @g.us suffix if missing
  const groupId = rawId.includes("@") ? rawId : `${rawId}@g.us`;

  console.log(`🔍 Looking up group: ${groupId}\n`);

  let chat;
  try {
    chat = await client.getChatById(groupId);
  } catch (err) {
    console.error(`❌ Could not find group "${groupId}"\n`);
    console.log("Run with --list-groups to see all available group IDs.");
    process.exit(1);
  }

  if (!chat.isGroup) {
    console.error("❌ That ID is not a group chat.");
    process.exit(1);
  }

  const participants = chat.participants;
  console.log(`📍 Group      : ${chat.name}`);
  console.log(`👥 Participants: ${participants.length}`);
  console.log(`\n🔄 Fetching contact names... (this may take a while for large groups)\n`);

  const members = [];
  const seenNumbers = new Set();

  for (let i = 0; i < participants.length; i++) {
    const p = participants[i];
    const number = p.id.user; // plain phone number, no @c.us

    // Skip duplicates
    if (seenNumbers.has(number)) continue;
    seenNumbers.add(number);

    let name = "Unknown";
    try {
      const contact = await client.getContactById(p.id._serialized);
      // pushname = the name the person set in WA profile
      // name = what you saved them as in contacts
      name = contact.pushname || contact.name || contact.shortName || "Unknown";
    } catch (_) {
      // Contact info unavailable — not in your contacts or not reachable
    }

    members.push({
      number,
      name,
      isAdmin: p.isAdmin || false,
      isSuperAdmin: p.isSuperAdmin || false,
    });

    // Live progress line
    process.stdout.write(
      `\r   [${i + 1}/${participants.length}] ${name.padEnd(25).slice(0, 25)} (${number})`
    );

    // Rate-limit every 15 contacts to avoid WhatsApp flagging the session
    if (i > 0 && i % 15 === 0) {
      await sleep(800);
    }
  }

  // Clear the progress line
  process.stdout.write("\r" + " ".repeat(80) + "\r");

  console.log(`\n✅ Collected ${members.length} unique member(s)\n`);

  // Export all three formats
  await exportResults(chat.name, members);

  console.log(`\n🎉 Done! Total exported: ${members.length}`);
  await client.destroy();
  process.exit(0);
}

// ─── Export ───────────────────────────────────────────────────────────────────

async function exportResults(groupName, members) {
  // Create exports/ folder if it doesn't exist
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // Build a safe filename from group name + timestamp
  const safeName = groupName.replace(/[^a-z0-9]/gi, "_").toLowerCase().slice(0, 40);
  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:.]/g, "-");
  const base = path.join(OUTPUT_DIR, `${safeName}_${timestamp}`);

  // ── JSON ──────────────────────────────────────────────────────────────────
  fs.writeFileSync(`${base}.json`, JSON.stringify(members, null, 2), "utf-8");
  console.log(`💾 JSON → ${base}.json`);

  // ── CSV ───────────────────────────────────────────────────────────────────
  const csvLines = [
    "Number,Name,IsAdmin,IsSuperAdmin",
    ...members.map(
      (m) =>
        `${m.number},${JSON.stringify(m.name)},${m.isAdmin},${m.isSuperAdmin}`
    ),
  ];
  fs.writeFileSync(`${base}.csv`, csvLines.join("\n"), "utf-8");
  console.log(`💾 CSV  → ${base}.csv`);

  // ── TXT ───────────────────────────────────────────────────────────────────
  const txtLines = [
    `Group    : ${groupName}`,
    `Exported : ${new Date().toLocaleString()}`,
    `Total    : ${members.length} members`,
    "─".repeat(50),
    ...members.map((m) => {
      const tag = m.isSuperAdmin ? " [Super Admin]" : m.isAdmin ? " [Admin]" : "";
      return `${m.number.padEnd(16)} ${m.name}${tag}`;
    }),
  ];
  fs.writeFileSync(`${base}.txt`, txtLines.join("\n"), "utf-8");
  console.log(`💾 TXT  → ${base}.txt`);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function printUsage() {
  console.log("Usage:");
  console.log("  List all groups:    node extract-members.js --list-groups");
  console.log("  Extract members:    node extract-members.js <GROUP_ID>");
  console.log("  Via .env:           set GROUP_ID=xxx@g.us in .env, then node extract-members.js");
  console.log("\nExample:");
  console.log("  node extract-members.js 120363XXXXXXXXXX@g.us\n");
}

// ─── Start ────────────────────────────────────────────────────────────────────

console.log("🚀 Starting WhatsApp Member Extractor...");
console.log("   Session stored in: wwebjs_session/");
console.log("   Exports saved to:  exports/\n");

client.initialize();
