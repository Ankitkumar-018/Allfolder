const axios = require('axios');
const fs = require('fs');
const path = require('path');

function toGoogleSheetCsvExportUrl(sheetUrl) {
  const match = sheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
  if (!match || !match[1]) {
    throw new Error('Invalid Google Sheet URL. Could not extract sheet id.');
  }

  const gidMatch = sheetUrl.match(/[?&]gid=(\d+)/);
  const gid = gidMatch ? gidMatch[1] : '0';
  const sheetId = match[1];

  return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
}

async function downloadSheetAsCsv(sheetUrl, destinationPath) {
  const exportUrl = toGoogleSheetCsvExportUrl(sheetUrl);
  const absolutePath = path.resolve(destinationPath);

  await fs.promises.mkdir(path.dirname(absolutePath), { recursive: true });

  const response = await axios.get(exportUrl, { responseType: 'arraybuffer', timeout: 15000 });
  await fs.promises.writeFile(absolutePath, response.data);

  return absolutePath;
}

module.exports = { downloadSheetAsCsv };
