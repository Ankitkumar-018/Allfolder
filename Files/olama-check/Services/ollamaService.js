async function generateStudyContent(topic) {
    const prompt = `
  Explain the topic: ${topic} in simple terms.
  Then generate 5 short quiz questions.
  Then give one motivational study tip.
  Respond in this format:
  
  Explanation:
  ...
  
  Quiz:
  1.
  2.
  3.
  4.
  5.
  
  Tip:
  ...
  `;
  
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3",
        prompt,
        stream: false
      })
    });
  
    const data = await response.json();
    return data.response;
  }
  
  module.exports = generateStudyContent;