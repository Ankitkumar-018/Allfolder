const { google } = require("googleapis");
const path = require("path");
require("dotenv").config();

// Shared auth + sheets client (created once, reused for writes)
let sheetsClient = null;
const spreadsheetId = process.env.SPREADSHEET_ID;
const SHEET_NAME = process.env.SHEET_NAME || "Sheet1";

async function getSheetsClient() {
  if (sheetsClient) return sheetsClient;

  const auth = new google.auth.GoogleAuth({
    keyFile: path.join(__dirname, "credentials.json"),
    // read+write so we can update the Status column
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const client = await auth.getClient();
  sheetsClient = google.sheets({ version: "v4", auth: client });
  return sheetsClient;
}

// ─── Read ─────────────────────────────────────────────────────────────────────
// Sheet columns expected:
//   A = Name  |  B = Number  |  C = Link  |  D = Status
async function getStudentsFromSheet() {
  const sheets = await getSheetsClient();
  const range = `${SHEET_NAME}!A2:D`;

  console.log("📊 Fetching student data from Google Sheets...");

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range,
  });

  const rows = response.data.values || [];

  if (rows.length === 0) {
    console.log("⚠️  No data found in the sheet.");
    return [];
  }

  const students = rows
    .map((row, index) => {
      const name      = (row[0] || "").toString().trim();
      const number    = (row[1] || "").toString().trim();
      const link      = (row[2] || "").toString().trim();
      const status    = (row[3] || "").toString().trim();
      const rowNumber = index + 2;

      if (!name || !number) {
        console.log(`⚠️  Row ${rowNumber}: Skipping — missing Name or Number`);
        return null;
      }

      if (!link) {
        console.log(`⚠️  Row ${rowNumber} (${name}): Skipping — missing Link`);
        return null;
      }

      if (status === "Sent ✅") {
        console.log(`⏭️  Row ${rowNumber} (${name}): Already sent — skipping`);
        return null;
      }

      return { name, number, link, rowNumber };
    })
    .filter(Boolean);

  console.log(`✅ Loaded ${students.length} student(s) to message.\n`);
  return students;
}

// ─── Write Status ─────────────────────────────────────────────────────────────
// Writes to column D of the given spreadsheet row number
async function updateStatus(rowNumber, status) {
  const sheets = await getSheetsClient();
  const range = `${SHEET_NAME}!D${rowNumber}`;

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range,
    valueInputOption: "RAW",
    requestBody: { values: [[status]] },
  });
}

module.exports = { getStudentsFromSheet, updateStatus };
