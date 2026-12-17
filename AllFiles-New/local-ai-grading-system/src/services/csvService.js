const fs = require('fs');
const path = require('path');
const csvParser = require('csv-parser');

function readSubmissionsFromCsv(csvFilePath) {
  return new Promise((resolve, reject) => {
    const absolutePath = path.resolve(csvFilePath);

    if (!fs.existsSync(absolutePath)) {
      return reject(new Error(`CSV file not found: ${absolutePath}`));
    }

    const submissions = [];

    fs.createReadStream(absolutePath)
      .pipe(csvParser())
      .on('data', (row) => {
        submissions.push({
          email: (row.email || '').trim(),
          question: (row.question || '').trim(),
          code: row.code || '',
          status: (row.status || 'Pending').trim()
        });
      })
      .on('end', () => resolve(submissions))
      .on('error', (error) => reject(error));
  });
}

async function initializeOutputCsv(outputCsvPath) {
  const absolutePath = path.resolve(outputCsvPath);
  const dir = path.dirname(absolutePath);

  await fs.promises.mkdir(dir, { recursive: true });
  await fs.promises.writeFile(absolutePath, 'email,total_marks,feedback,status\n', 'utf8');
}

function escapeCsvField(value) {
  const text = String(value ?? '');
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

async function appendOutputRow(outputCsvPath, row) {
  const line = [
    escapeCsvField(row.email),
    escapeCsvField(row.total_marks),
    escapeCsvField(row.feedback),
    escapeCsvField(row.status)
  ].join(',') + '\n';

  await fs.promises.appendFile(path.resolve(outputCsvPath), line, 'utf8');
}

module.exports = {
  readSubmissionsFromCsv,
  initializeOutputCsv,
  appendOutputRow
};
