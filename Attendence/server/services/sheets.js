const { google } = require('googleapis');

const SHEET_ID = process.env.GOOGLE_SHEET_ID;
const STUDENTS_SHEET = 'Students';
const COURSES = [
  'Entrepreneurship',
  'Data Science',
  'AIML',
  'Agentic AI',
  'Software Dev with AI',
];

function getAuth() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON is not set');
  const credentials = JSON.parse(raw);
  return new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

async function getSheetsClient() {
  const auth = getAuth();
  return google.sheets({ version: 'v4', auth });
}

// Returns all students as array of objects
async function getAllStudents() {
  const sheets = await getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: `${STUDENTS_SHEET}!A:E`,
  });

  const rows = res.data.values || [];
  if (rows.length < 2) return [];

  const [header, ...data] = rows;
  const keys = header.map((h) => h.trim().toLowerCase().replace(/\s+/g, '_'));

  return data.map((row) => {
    const obj = {};
    keys.forEach((key, i) => {
      obj[key] = (row[i] || '').trim();
    });
    return obj;
  });
}

// Find a student by email (case-insensitive) or phone (exact)
async function findStudent(identifier) {
  const students = await getAllStudents();
  const lower = identifier.toLowerCase();

  return (
    students.find(
      (s) =>
        (s.email && s.email.toLowerCase() === lower) ||
        (s.phone && s.phone === identifier)
    ) || null
  );
}

// Ensure a sheet tab exists with the given name; create if missing
async function ensureSheet(sheetName) {
  const sheets = await getSheetsClient();
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
  const exists = meta.data.sheets.some(
    (s) => s.properties.title === sheetName
  );

  if (!exists) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: {
        requests: [
          {
            addSheet: {
              properties: { title: sheetName },
            },
          },
        ],
      },
    });

    // Write header row
    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range: `'${sheetName}'!A1:E1`,
      valueInputOption: 'RAW',
      requestBody: {
        values: [['Timestamp', 'Name', 'Email/Phone', 'Roll Number', 'Course']],
      },
    });
  }
}

// Check if student already marked attendance in a given sheet
async function isAlreadyMarked(sheetName, identifier) {
  const sheets = await getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: `'${sheetName}'!A:E`,
  });

  const rows = res.data.values || [];
  if (rows.length < 2) return false;

  const lower = identifier.toLowerCase();
  return rows.slice(1).some((row) => {
    const val = (row[2] || '').trim();
    return val.toLowerCase() === lower || val === identifier;
  });
}

// Append attendance record to lecture sheet
async function recordAttendance(sheetName, student, identifier) {
  await ensureSheet(sheetName);

  const sheets = await getSheetsClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
    range: `'${sheetName}'!A:E`,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [
        [
          new Date().toISOString(),
          student.name || '',
          identifier,
          student.roll_number || '',
          student.course || '',
        ],
      ],
    },
  });
}

module.exports = {
  findStudent,
  ensureSheet,
  isAlreadyMarked,
  recordAttendance,
  COURSES,
};
