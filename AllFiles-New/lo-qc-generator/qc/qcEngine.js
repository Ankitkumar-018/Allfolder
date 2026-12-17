// export function runQC(content, lo) {
//     const errors = [];
  
//     const requiredFiles = [
//       "Info.md",
//       "Pre Read.md",
//       "Lecture Script.md",
//       "Lecture Notes.md",
//       "In-class Quiz.md",
//       "Question Bank",
//       "Editorials"
//     ];
  
//     requiredFiles.forEach(file => {
//       if (!content[file]) {
//         errors.push(`${file} missing`);
//       }
//     });
  
//     // Check MCQ 4 options
//     const quiz = content["In-class Quiz.md"];
//     if (quiz) {
//       const matches = quiz.match(/A\)|B\)|C\)|D\)/g);
//       if (!matches || matches.length % 4 !== 0) {
//         errors.push("Quiz does not contain exactly 4 options per question");
//       }
//     }
  
//     // Check Bloom verb
//     const firstWord = lo.title.split(" ")[0];
//     const bloomVerbs = [
//       "Analyze","Describe","Implement","Evaluate",
//       "Compare","Design","Explain","Apply","Create"
//     ];
  
//     if (!bloomVerbs.includes(firstWord)) {
//       errors.push("LO title does not start with Bloom verb");
//     }
  
//     // Check Editorial count matches Question count
//     const qb = content["Question Bank"];
//     const ed = content["Editorials"];
  
//     if (qb && ed) {
//       if (Object.keys(qb).length !== Object.keys(ed).length) {
//         errors.push("Mismatch between Question Bank and Editorial count");
//       }
//     }
  
//     return {
//       passed: errors.length === 0,
//       errors
//     };
//   }

export function runQC(files) {
    const errors = [];
  
    const requiredFiles = [
      "Info.md",
      "Pre Read.md",
      "Lecture Script.md",
      "Lecture Notes.md",
      "In-class Quiz.md"
    ];
  
    requiredFiles.forEach(file => {
      if (!files[file]) {
        errors.push(`${file} missing`);
      }
    });
  
    // Quiz validation
    if (files["In-class Quiz.md"]) {
        const quizContent = files["In-class Quiz.md"];
      
        // Split questions by numbering like 1. 2. 3.
        const questions = quizContent.split(/\n\d+\.\s/).filter(q => q.trim());
      
        questions.forEach((q, index) => {
          // Count options starting with a) b) c) d) OR A) B) C) D)
          const options = q.match(/^[a-dA-D]\)/gm);
      
          if (!options || options.length !== 4) {
            errors.push(`Quiz question ${index + 1} must have exactly 4 options`);
          }
        });
      }
    // Question Bank & Editorial mapping
    const qb = Object.keys(files).filter(f => f.startsWith("Question Bank/"));
    const ed = Object.keys(files).filter(f => f.startsWith("Editorials/"));
  
    if (qb.length === 0) errors.push("No Question Bank files found");
    if (ed.length === 0) errors.push("No Editorial files found");
  
    if (qb.length !== ed.length) {
      errors.push("Mismatch between Question Bank and Editorial count");
    }
  
    return {
      passed: errors.length === 0,
      errors
    };
  }