// // // import fs from "fs";
// // // import { callLLM } from "./services/llmService.js";
// // // import { buildGeneratorPrompt } from "./prompts/generatorPrompt.js";
// // // import { parseFiles } from "./utils/fileParser.js";
// // // import { saveFiles } from "./utils/fileUtils.js";
// // // // import { runQC } from "./qc/qcEngine.js";

// // // const los = JSON.parse(fs.readFileSync("./input/los.json"));

// // // async function processLO(lo, index, total) {
// // //   console.log("\n=========================================");
// // //   console.log(`🚀 Processing LO ${index + 1} of ${total}`);
// // //   console.log(`📘 ${lo.loCode} - ${lo.title}`);
// // //   console.log("=========================================");

// // //   const prompt = buildGeneratorPrompt(lo);
// // //   const raw = await callLLM(prompt);

// // //   if (!raw) {
// // //     console.log("❌ No response from LLM");
// // //     return false;
// // //   }

// // //   const files = parseFiles(raw);

// // //   console.log(files["In-class Quiz.md"]);
// // // //   const qc = runQC(files);

// // // //   if (!qc.passed) {
// // // //     console.log("❌ QC FAILED:");
// // // //     qc.errors.forEach((e, i) => console.log(`${i + 1}. ${e}`));
// // // //     return false;
// // // //   }

// // // //   saveFiles(lo, files);
// // // //   return true;
// // // // }

// // // async function main() {
// // //   console.log("🔥 SOP Markdown Engine Started");

// // //   const total = los.length;
// // //   let success = 0;

// // //   for (let i = 0; i < total; i++) {
// // //     const result = await processLO(los[i], i, total);
// // //     if (result) success++;
// // //   }

// // //   console.log("\n SUMMARY");
// // //   console.log(`Total LOs: ${total}`);
// // //   console.log(`Successfully Generated: ${success}`);
// // // }

// // // main();


// // import fs from "fs";
// // import { callLLM } from "./services/llmService.js";
// // import { buildGeneratorPrompt } from "./prompts/generatorPrompt.js";
// // import { parseFiles } from "./utils/fileParser.js";
// // import { saveFiles } from "./utils/fileUtils.js";

// // const los = JSON.parse(fs.readFileSync("./input/los.json"));

// // async function processLO(lo, index, total) {
// //   console.log("\n=========================================");
// //   console.log(`🚀 Processing LO ${index + 1} of ${total}`);
// //   console.log(`📘 ${lo.loCode} - ${lo.title}`);
// //   console.log("=========================================");

// //   const prompt = buildGeneratorPrompt(lo);
// //   const raw = await callLLM(prompt);

// //   if (!raw) {
// //     console.log("❌ No response from LLM");
// //     return false;
// //   }

// //   const files = parseFiles(raw);

// //   if (Object.keys(files).length === 0) {
// //     console.log("❌ No files parsed from response");
// //     return false;
// //   }

// //   saveFiles(lo, files);

// //   return true;
// // }

// // async function main() {
// //   console.log("🔥 SOP Markdown Engine Started");

// //   const total = los.length;
// //   let success = 0;

// //   for (let i = 0; i < total; i++) {
// //     const result = await processLO(los[i], i, total);
// //     if (result) success++;
// //   }

// //   console.log("\n📊 SUMMARY");
// //   console.log(`Total LOs: ${total}`);
// //   console.log(`Successfully Generated: ${success}`);
// // }

// // main();


// import fs from "fs";
// import path from "path";
// import { callLLM } from "./services/llmService.js";

// const los = JSON.parse(fs.readFileSync("./input/los.json"));

// function save(basePath, fileName, content) {
//   const fullPath = path.join(basePath, fileName);
//   fs.mkdirSync(path.dirname(fullPath), { recursive: true });
//   fs.writeFileSync(fullPath, content);
// }

// async function generatePreRead(lo) {
//   return await callLLM(`
// Generate a deeply detailed Pre Read.md (800+ words)
// for:

// ${lo.loCode} - ${lo.title}

// Include:
// - Concept intro
// - Historical evolution
// - Real-world analogy
// - Industry example
// - External link
// - S3 image placeholder

// Return ONLY markdown content.
// `);
// }

// async function generateLectureScript(lo, preRead) {
//   return await callLLM(`
// Using the following Pre Read content:

// ${preRead}

// Generate a FULL Lecture Script (2000+ words)
// Follow strictly:
// ## Why
// ## What
// ## How

// Instructor-facing.
// Include code snippet and demo placeholder.

// Return ONLY markdown.
// `);
// }

// async function generateLectureNotes(script) {
//   return await callLLM(`
// Using this Lecture Script:

// ${script}

// Generate Lecture Notes (900+ words).
// Student-facing.
// Structured bullets.
// Comparison tables.
// No durations.

// Return ONLY markdown.
// `);
// }

// async function generateQuestionBank(lo) {
//   return await callLLM(`
// Generate 6 industry-level questions for:

// ${lo.loCode} - ${lo.title}

// Distribution:
// 30% Knowledge
// 40% Implementation
// 30% Application

// Include:
// - MCQ
// - Coding
// - Subjective

// Coding must include:
// Input format
// Output format
// Constraints
// Sample I/O

// Return markdown in format:

// # Q1
// (content)

// # Q2
// (content)
// `);
// }

// async function generateEditorials(questionBank) {
//   return await callLLM(`
// Using this Question Bank:

// ${questionBank}

// Generate matching editorials for each question.

// Each editorial must include:

// 1. Title
// 2. Problem Description
// 3. Objective
// 4. Hint
// 5. Short Explanation
// 6. Detailed Explanation
// 7. Constraints (if applicable)

// Return markdown.
// `);
// }

// async function generateQuiz(script) {
//   return await callLLM(`
// Using the Lecture Script:

// ${script}

// Generate exactly 3 quiz questions.

// Format:

// 1. Question text

// a) Option
// b) Option
// c) Option
// d) Option

// Include:
// - 1 Knowledge
// - 1 Implementation
// - 1 Application

// Return markdown only.
// `);
// }

// async function generateInfo(lo) {
//   return await callLLM(`
// Generate Info.md for:

// ${lo.loCode} - ${lo.title}

// Include:

// 1. Duration Table
// 2. Assignment Problems Table (6 questions)
// 3. Proper 30/40/30 distribution

// Return markdown only.
// `);
// }

// async function processLO(lo) {
//   const basePath = `./output/Module-${lo.module}/${lo.topic}/${lo.loCode}`;

//   console.log(" Stage 1: Pre Read");
//   const preRead = await generatePreRead(lo);
//   save(basePath, "Pre Read.md", preRead);

//   console.log(" Stage 2: Lecture Script");
//   const script = await generateLectureScript(lo, preRead);
//   save(basePath, "Lecture Script.md", script);

//   console.log(" Stage 3: Lecture Notes");
//   const notes = await generateLectureNotes(script);
//   save(basePath, "Lecture Notes.md", notes);

//   console.log(" Stage 4: Question Bank");
//   const qb = await generateQuestionBank(lo);
//   save(basePath, "Question Bank/Q1_Q6.md", qb);

//   console.log(" Stage 5: Editorials");
//   const editorials = await generateEditorials(qb);
//   save(basePath, "Editorials/All_Editorials.md", editorials);

//   console.log(" Stage 6: Quiz");
//   const quiz = await generateQuiz(script);
//   save(basePath, "In-class Quiz.md", quiz);

//   console.log(" Stage 7: Info");
//   const info = await generateInfo(lo);
//   save(basePath, "Info.md", info);

//   console.log(" Completed:", lo.loCode);
// }

// async function main() {
//   console.log("🔥 MULTI-STAGE SOP ENGINE STARTED");

//   for (const lo of los) {
//     await processLO(lo);
//   }

//   console.log(" ALL LOs COMPLETE");
// }

// main();

import fs from "fs";
import path from "path";
import { callLLM } from "./services/llmService.js";

const los = JSON.parse(fs.readFileSync("./input/los.json"));

function save(basePath, fileName, content) {
  const fullPath = path.join(basePath, fileName);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim());
}

function cleanMarkdown(content) {
  return content
    .replace(/!\[.*?\]\(.*?\)/g, "") // remove image syntax
    .replace(/Here are.*markdown format.*\n?/gi, "")
    .replace(/Below is.*\n?/gi, "")
    .replace(/={3,}/g, "")
    .replace(/-{3,}/g, "")
    .trim();
}

/* ---------------- STAGE 1: PRE READ ---------------- */

async function generatePreRead(lo) {
  return await callLLM(`
Generate Pre Read.md (minimum 900 words) for:

${lo.loCode} - ${lo.title}

Include:
- Concept introduction
- Historical evolution
- Real-world analogy
- Industry example
- One academic external reference link

IMAGE RULES:
- Do NOT include images
- Do NOT include placeholders
- Do NOT reference diagrams

MARKDOWN STYLE RULES:
- Use proper # headings
- No ===== or ---- separators
- No meta commentary
- No filler sentences

Return ONLY markdown.
`);
}

/* ---------------- STAGE 2: LECTURE SCRIPT ---------------- */

async function generateLectureScript(lo, preRead) {
  return await callLLM(`
Using this Pre Read:

${preRead}

Generate Lecture Script (minimum 2000 words).

Structure strictly:

# Lecture Script

## Why
## What
## How

Include:
- Deep explanations
- Code snippets if applicable
- Real case study
- Instructor-facing tone

IMAGE RULES:
No images or placeholders.

MARKDOWN STYLE RULES:
Clean headings only.

Return ONLY markdown.
`);
}

/* ---------------- STAGE 3: LECTURE NOTES ---------------- */

async function generateLectureNotes(script) {
  return await callLLM(`
Using this Lecture Script:

${script}

Generate Lecture Notes (minimum 1000 words).

Student-facing.
Include:
- Bullet summaries
- Tables
- Step-by-step explanations

No images.
No meta commentary.
Clean markdown.

Return ONLY markdown.
`);
}

/* ---------------- STAGE 4: QUESTION BANK ---------------- */

async function generateQuestionBank(lo) {
  return await callLLM(`
Generate exactly 4 industry-level questions for:

${lo.loCode} - ${lo.title}

Distribution:
- 1 Knowledge
- 2 Implementation
- 1 Application

Mix:
- MCQ
- Coding
- Subjective

Coding must include:
- Input format
- Output format
- Constraints
- Sample I/O

Format strictly:

# Q1
(content)

# Q2
(content)

# Q3
(content)

# Q4
(content)

No images.
No commentary.
Return ONLY markdown.
`);
}

/* ---------------- STAGE 5: EDITORIALS ---------------- */

async function generateEditorials(questionBank) {
  return await callLLM(`
Using the following Question Bank:

${questionBank}

Generate matching Editorials for each question.

Each editorial must follow:

# Q1

## Problem Description
## Objective
## Hint
## Short Explanation
## Detailed Explanation
## Constraints (if applicable)

Generate for Q1–Q4 only.
No images.
Return ONLY markdown.
`);
}

/* ---------------- STAGE 6: QUIZ ---------------- */

async function generateQuiz(script) {
  return await callLLM(`
Using this Lecture Script:

${script}

Generate exactly 3 quiz questions.

Format strictly:

1. Question text

a) Option  
b) Option  
c) Option  
d) Option  

**Answer:** a

Include:
- 1 Knowledge
- 1 Implementation
- 1 Application

No images.
No commentary.
Return ONLY markdown.
`);
}

/* ---------------- STAGE 7: INFO ---------------- */

async function generateInfo(lo) {
  return await callLLM(`
Generate Info.md for:

${lo.loCode} - ${lo.title}

Include:

## Pre-Read & Lecture Duration Table

| Item | Duration |
|------|----------|
| Pre Read | X minutes |
| Lecture Notes | X minutes |
| Lecture Script | X minutes |

## Assignment Problems Duration Table

Include 4 problems (Q1–Q4).

Ensure:
- 30% Knowledge
- 40% Implementation
- 30% Application
- Low/Medium/High mix

No images.
Clean markdown only.
Return ONLY markdown.
`);
}

/* ---------------- PROCESS LO ---------------- */

async function processLO(lo) {
  const basePath = `./output/Module-${lo.module}/${lo.topic}/${lo.loCode}`;

  console.log(" Stage 1: Pre Read");
  const preRead = cleanMarkdown(await generatePreRead(lo));
  save(basePath, "Pre Read.md", preRead);

  console.log(" Stage 2: Lecture Script");
  const script = cleanMarkdown(await generateLectureScript(lo, preRead));
  save(basePath, "Lecture Script.md", script);

  console.log(" Stage 3: Lecture Notes");
  const notes = cleanMarkdown(await generateLectureNotes(script));
  save(basePath, "Lecture Notes.md", notes);

  console.log(" Stage 4: Question Bank");
  const qbRaw = cleanMarkdown(await generateQuestionBank(lo));
  const questions = qbRaw.split(/(?=# Q\d+)/g);
  questions.forEach(q => {
    const match = q.match(/# Q(\d+)/);
    if (match) {
      save(basePath, `Question Bank/Q${match[1]}.md`, q);
    }
  });

  console.log(" Stage 5: Editorials");
  const edRaw = cleanMarkdown(await generateEditorials(qbRaw));
  const editorials = edRaw.split(/(?=# Q\d+)/g);
  editorials.forEach(e => {
    const match = e.match(/# Q(\d+)/);
    if (match) {
      save(basePath, `Editorials/Q${match[1]}.md`, e);
    }
  });

  console.log(" Stage 6: Quiz");
  const quiz = cleanMarkdown(await generateQuiz(script));
  save(basePath, "In-class Quiz.md", quiz);

  console.log(" Stage 7: Info");
  const info = cleanMarkdown(await generateInfo(lo));
  save(basePath, "Info.md", info);

  console.log(" Completed:", lo.loCode);
}

async function main() {
  console.log("🔥 MULTI-STAGE SOP ENGINE STARTED");

  for (const lo of los) {
    await processLO(lo);
  }

  console.log("🎉 ALL LOs COMPLETE");
}

main();