// // // export function buildGeneratorPrompt(lo) {
// // //     return `
// // //   You are a Senior Curriculum Architect.
  
// // //   Generate ALL 7 Markdown files for the following LO.
  
// // //   LO DETAILS:
// // //   Course: ${lo.course}
// // //   Module: ${lo.module}
// // //   Topic: ${lo.topic}
// // //   LO Code: ${lo.loCode}
// // //   LO Title: ${lo.title}
// // //   Prerequisites: ${lo.prerequisites || "None"}
  
// // //   FILES REQUIRED:
// // //   1. Info.md
// // //   2. Pre Read.md
// // //   3. Lecture Script.md
// // //   4. Lecture Notes.md
// // //   5. In-class Quiz.md
// // //   6. Question Bank (multiple Q files)
// // //   7. Editorials (1 per Question Bank Q)
  
// // //   STRICT RULES:
// // //   - Bloom verb at start of LO title
// // //   - Why → What → How flow
// // //   - 1–3 quiz questions (4 options each)
// // //   - 30/40/30 distribution
// // //   - No filler text
// // //   - No "you will learn"
// // //   - Markdown clean formatting
// // //   - Industry-level assignments
  
// // //   Return STRICT JSON:
  
// // //   {
// // //     "Info.md": "...",
// // //     "Pre Read.md": "...",
// // //     "Lecture Script.md": "...",
// // //     "Lecture Notes.md": "...",
// // //     "In-class Quiz.md": "...",
// // //     "Question Bank": {
// // //       "Q1.md": "...",
// // //       "Q2.md": "..."
// // //     },
// // //     "Editorials": {
// // //       "Q1.md": "...",
// // //       "Q2.md": "..."
// // //     }
// // //   }
  
// // //   Return ONLY valid JSON.


// // //   CRITICAL INSTRUCTION:
// // // - Return ONLY raw JSON.
// // // - Do NOT wrap JSON inside markdown.
// // // - Do NOT add explanation.
// // // - Do NOT add text before or after JSON.
// // // - Ensure valid JSON syntax (no trailing commas).


// // //   `;
// // //   }

// // export function buildGeneratorPrompt(lo) {
// //     return `
// //   You are a Senior Curriculum Architect.
  
// //   Generate FULL DETAILED SOP-compliant content.
  
// //   LO Code: ${lo.loCode}
// //   LO Title: ${lo.title}
// //   Module: ${lo.module}
// //   Topic: ${lo.topic}
  
// //   STRICT SOP REQUIREMENTS:
  
// //   - Exactly 7 files.
// //   - Clean Markdown.
// //   - Why → What → How in Lecture Script.
// //   - 1–3 quiz questions, 4 options each.
// //   - Question Bank ↔ Editorials 1:1.
// //   - Industry-level assignments.
// //   - No filler text.
// //   - No extra commentary.
  
// //   Return ONLY Markdown in this format:
  
// //   ===FILE: Info.md===
// //   (content)
  
// //   ===FILE: Pre Read.md===
// //   (content)
  
// //   ===FILE: Lecture Script.md===
// //   (content)
  
// //   ===FILE: Lecture Notes.md===
// //   (content)
  
// //   ===FILE: In-class Quiz.md===
// //   (content)
  
// //   ===FILE: Question Bank/Q1.md===
// //   (content)
  
// //   ===FILE: Question Bank/Q2.md===
// //   (content)
  
// //   ===FILE: Question Bank/Q3.md===
// //   (content)

// //   ===FILE: Editorials/Q1.md===
// //   (content)
  
// //   ===FILE: Editorials/Q2.md===
// //   (content)
   
// //   ===FILE: Editorials/Q3.md===
// //   (content)
  
// //   Do NOT wrap in markdown code blocks.
// //   Do NOT add explanations.
// //   `;
// //   }


// export function buildGeneratorPrompt(lo) {
//     return `
//   You are a Senior Curriculum Architect and Instructional Design Expert.
  
//   Generate FULL ACADEMIC-GRADE content strictly following the SOP structure below.
  
//   LO DETAILS:
//   Course: ${lo.course}
//   Module: ${lo.module}
//   Topic: ${lo.topic}
//   LO Code: ${lo.loCode}
//   LO Title: ${lo.title}
  
//   ========================================
//   MANDATORY STRUCTURE RULES
//   ========================================
  
//   You must generate EXACTLY these 7 content files in Markdown:
  
//   1. Info.md
//   2. Pre Read.md
//   3. Lecture Script.md
//   4. Lecture Notes.md
//   5. In-class Quiz.md
//   6. Question Bank (multiple Q files)
//   7. Editorials (matching each Question Bank question)
  
//   Use this exact delimiter format:
  
//   ===FILE: Info.md===
//   (content)
  
//   ===FILE: Pre Read.md===
//   (content)
  
//   ===FILE: Lecture Script.md===
//   (content)
  
//   ===FILE: Lecture Notes.md===
//   (content)
  
//   ===FILE: In-class Quiz.md===
//   (content)
  
//   ===FILE: Question Bank/Q1.md===
//   (content)
  
//   ===FILE: Question Bank/Q2.md===
//   (content)
  
//   ===FILE: Editorials/Q1.md===
//   (content)
  
//   ===FILE: Editorials/Q2.md===
//   (content)
  
//   Do NOT wrap in markdown code blocks.
//   Do NOT add any explanation outside file blocks.
  
//   ========================================
//   ACADEMIC DEPTH REQUIREMENTS (MINIMUM LENGTHS)
//   ========================================
  
//   Minimum word counts:
  
//   - Info.md: 300+ words
//   - Pre Read.md: 800+ words
//   - Lecture Script.md: 1800+ words
//   - Lecture Notes.md: 900+ words
//   - Question Bank (total): 1200+ words
//   - Editorials (total): 1500+ words
  
//   All explanations must be detailed, rigorous, and technically accurate.
//   Avoid short sections.
//   Avoid generic statements.
//   Avoid filler text.
  
//   ========================================
//   FILE-SPECIFIC REQUIREMENTS
//   ========================================
  
//   1️⃣ Info.md must include:
  
//   A) Pre-Read & Lecture Duration Table:
  
//   | Item | Duration |
//   |------|----------|
//   | Pre Read | X minutes |
//   | Lecture Notes | X minutes |
//   | Lecture Script | X minutes |
  
//   B) Assignment Problems Duration Table:
  
//   | Problem Code | Duration to Solve | Difficulty | Prerequisite LOs | Category | Type |
  
//   You must include at least 6 assignment problems.
  
//   Follow exact distribution:
//   - Knowledge: 30%
//   - Implementation: 40%
//   - Application: 30%
  
//   Ensure Low, Medium, High difficulty spread.
  
//   ---
  
//   2️⃣ Pre Read.md
  
//   - Conceptual primer (not full lecture)
//   - Historical context or conceptual evolution
//   - At least 1 real-world analogy
//   - At least 1 industry example
//   - At least 1 external reading link
//   - S3 image placeholder like:
//     ![Diagram](S3_IMAGE_URL)
  
//   No "you will learn" statements.
  
//   ---
  
//   3️⃣ Lecture Script.md
  
//   Must strictly follow:
  
//   ## Why
//   Explain importance, industry impact, failure of previous systems.
  
//   ## What
//   Formal definitions, conceptual architecture, layered explanation.
  
//   ## How
//   Step-by-step breakdown.
//   Include:
//   - Code snippets (if applicable)
//   - Real case study
//   - Demo URL placeholder
//   - S3 slide reference markers
  
//   Instructor-facing tone.
//   Highly detailed.
  
//   ---
  
//   4️⃣ Lecture Notes.md
  
//   Student-facing reference.
//   Include:
//   - Key bullet summaries
//   - Concept comparison tables
//   - Step-by-step explanations
//   - Diagram placeholders (S3)
//   - No durations
//   - No filler
  
//   ---
  
//   5️⃣ In-class Quiz.md
  
//   - Exactly 3 questions
//   - Each question must have exactly 4 options
//   - Format:
  
//   1. Question text
  
//   a) Option  
//   b) Option  
//   c) Option  
//   d) Option  
  
//   Include:
//   - 1 Knowledge question
//   - 1 Implementation question
//   - 1 Application question
  
//   ---
  
//   6️⃣ Question Bank
  
//   At least 6 questions total.
  
//   Include mix of:
//   - MCQ
//   - MSQ
//   - Coding
//   - Subjective
//   - Application tasks
  
//   Coding problems must include:
//   - Input format
//   - Output format
//   - Constraints
//   - Sample I/O
  
//   Industry-level difficulty.
//   Not textbook-trivial.
  
//   ---
  
//   7️⃣ Editorials
  
//   One editorial per Question Bank question.
  
//   Each must follow structure:
  
//   1. Title  
//   2. Problem Description  
//   3. Objective  
//   4. Hint  
//   5. Short Explanation  
//   6. Detailed Explanation  
//   7. Constraints / Edge Cases (if applicable)
  
//   Detailed and rigorous.
  
//   ========================================
//   WRITING STANDARDS
//   ========================================
  
//   - LO title must start with Bloom’s taxonomy verb.
//   - Use clear Markdown hierarchy (#, ##, ###).
//   - Use clean formatting.
//   - No broken sections.
//   - No generic filler.
//   - Every section must add value.
  
//   ========================================
  
//   Return ONLY the file blocks in the specified delimiter format.
//   No explanations outside blocks.
//   No markdown code fences.
//   `;
//   }


export function buildGeneratorPrompt(lo) {
    return `
  You are a Senior Curriculum Architect.
  
  Your task:
  Generate FULL academic-grade content by strictly following the reference example below.
  
  ====================================================
  REFERENCE EXAMPLE (QUALITY BENCHMARK)
  ====================================================
  
  ===FILE: Info.md===
  # LO-1.1.1: Analyze the evolution of AI systems
  
  ## Pre-Read & Lecture Duration Table
  
  | Item | Duration |
  |------|----------|
  | Pre Read | 15 minutes |
  | Lecture Notes | 35 minutes |
  | Lecture Script | 60 minutes |
  
  ## Assignment Problems Duration Table
  
  | Problem Code | Duration to Solve | Difficulty | Prerequisite LOs | Category | Type |
  |--------------|------------------|------------|------------------|----------|------|
  | Q1 | 5 min | Low | None | Knowledge | MCQ |
  | Q2 | 8 min | Medium | LO-1.1.1 | Implementation | Coding |
  | Q3 | 10 min | Medium | LO-1.1.1 | Application | Subjective |
  | Q4 | 12 min | High | LO-1.1.1 | Implementation | Coding |
  | Q5 | 15 min | High | LO-1.1.1 | Application | Case Study |
  | Q6 | 6 min | Low | None | Knowledge | MSQ |
  
  Ensure 30% Knowledge, 40% Implementation, 30% Application.
  
  ---
  
  ===FILE: Pre Read.md===
  # Evolution of Artificial Intelligence
  
  Artificial Intelligence has evolved through multiple paradigms. Early systems were rule-based, relying on symbolic logic and deterministic mappings.
  
  For example, ELIZA (1966) simulated conversation using pattern matching. However, it lacked contextual understanding.
  
  Real-world analogy:  
  A rule-based system behaves like a calculator. It produces correct outputs only for predefined expressions.
  
  In contrast, statistical models introduced probabilistic reasoning. Markov Chains modeled text generation through transition probabilities.
  
  External Reading:
  https://arxiv.org/abs/1706.03762
  
  ![Transformer Architecture](S3_IMAGE_URL)
  
  (Deep conceptual explanation continues...)
  
  ---
  
  ===FILE: Lecture Script.md===
  # Lecture Script
  
  ## Why
  
  Why did AI transition from rule-based systems to generative models?
  
  Because deterministic systems fail in open-ended environments. Fraud detection, language translation, and image synthesis require probabilistic reasoning.
  
  Example: A spam filter based purely on keyword rules collapses when attackers change vocabulary.
  
  ## What
  
  Generative AI models learn probability distributions over data.
  
  Key stages:
  - Rule-Based AI
  - Statistical NLP
  - Neural Networks
  - GANs
  - Transformers
  - Foundation Models
  
  ## How
  
  Step-by-step:
  
  1. Tokenization
  2. Embedding
  3. Self-Attention
  4. Decoder Output
  
  Example code:
  
  \`\`\`python
  import torch
  import torch.nn as nn
  \`\`\`
  
  (Extensive instructor-facing explanation continues...)
  
  ---
  
  ===FILE: Lecture Notes.md===
  # Key Takeaways
  
  - Rule-based AI = deterministic
  - Statistical AI = probabilistic
  - GANs = adversarial learning
  - Transformers = self-attention
  
  ## Comparison Table
  
  | Era | Strength | Limitation |
  |-----|----------|------------|
  | Rule-based | Interpretability | No scalability |
  | GANs | Realistic generation | Mode collapse |
  | Transformers | Context modeling | High compute |
  
  (Detailed notes continue...)
  
  ---
  
  ===FILE: In-class Quiz.md===
  1. Which approach relied on deterministic logic?
  
  a) Neural Networks  
  b) Rule-Based Systems  
  c) GANs  
  d) Transformers  
  
  2. What enabled large-scale generative models?
  
  a) Decision Trees  
  b) Self-Attention  
  c) k-NN  
  d) SVM  
  
  3. GANs consist of:
  
  a) Encoder & Decoder  
  b) Generator & Discriminator  
  c) Tokenizer & Encoder  
  d) CNN & RNN  
  
  ---
  
  ===FILE: Question Bank/Q1.md===
  # Q1
  
  Explain why rule-based systems fail in dynamic environments.
  
  ---
  
  ===FILE: Question Bank/Q2.md===
  # Q2
  
  Implement a simple Markov Chain text generator.
  
  Input: Text corpus  
  Output: Generated sentence  
  Constraints: Order-1 chain  
  
  ---
  
  ===FILE: Editorials/Q1.md===
  # Q1 Editorial
  
  ## Problem Description
  Explain limitations of rule-based systems.
  
  ## Objective
  Understand scalability issues.
  
  ## Hint
  Consider unseen inputs.
  
  ## Short Explanation
  Rules cannot cover combinatorial possibilities.
  
  ## Detailed Explanation
  Dynamic systems require probabilistic generalization.
  
  ---
  
  ===FILE: Editorials/Q2.md===
  # Q2 Editorial
  
  ## Problem Description
  Build a Markov chain generator.
  
  ## Objective
  Understand probabilistic transitions.
  
  ## Hint
  Use dictionary mapping states.
  
  ## Short Explanation
  Each state transitions based on probability.
  
  ## Detailed Explanation
  Markov property assumes next state depends only on current state.
  
  ====================================================
  END OF REFERENCE EXAMPLE
  ====================================================
  
  Now generate FULL content for:
  
  LO Code: ${lo.loCode}
  LO Title: ${lo.title}
  Module: ${lo.module}
  Topic: ${lo.topic}
  
  STRICT REQUIREMENTS:
  - Follow the exact structure and depth shown above.
  - Expand each section significantly.
  - Maintain academic rigor.
  - Maintain Why → What → How.
  - Ensure 6 Question Bank problems minimum.
  - Ensure matching Editorials.
  - Ensure 3 quiz questions, 4 options each.
  - No filler text.
  - No explanations outside file blocks.
  
  Return ONLY the file blocks in the specified format.
  `;
  }