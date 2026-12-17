export function buildFixPrompt(originalOutput, errors) {
    return `
  The following generated content failed QC.
  
  ERRORS:
  ${errors.join("\n")}
  
  Fix the issues strictly.
  
  Original Content:
  ${JSON.stringify(originalOutput)}
  
  Return corrected STRICT JSON only.
  `;
  }