const fs = require('fs');
const path = require('path');

function validateRubric(rubric) {
  if (!rubric || typeof rubric !== 'object') {
    throw new Error('Rubric must be a JSON object.');
  }

  const keys = ['logic', 'readability', 'optimization'];

  for (const key of keys) {
    const value = rubric[key];
    if (!Number.isFinite(value) || value < 0) {
      throw new Error(`Rubric key \"${key}\" must be a non-negative number.`);
    }
  }

  return {
    logic: Number(rubric.logic),
    readability: Number(rubric.readability),
    optimization: Number(rubric.optimization)
  };
}

async function loadRubricFromFile(rubricPath) {
  const absolutePath = path.resolve(rubricPath);
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Rubric file not found: ${absolutePath}`);
  }

  const data = await fs.promises.readFile(absolutePath, 'utf8');
  const parsed = JSON.parse(data);

  return validateRubric(parsed);
}

function validateSubmissionRow(row) {
  return Boolean(row.email && row.question && row.code);
}

module.exports = {
  validateRubric,
  loadRubricFromFile,
  validateSubmissionRow
};
