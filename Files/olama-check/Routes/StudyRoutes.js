const express = require("express");
const router = express.Router();
const Study = require("../Models/Study");
const generateStudyContent = require("../Services/ollamaService");

router.post("/generate", async (req, res) => {
  try {
    const { topic } = req.body;

    if (!topic) {
      return res.status(400).json({ message: "Topic is required" });
    }

    const aiResponse = await generateStudyContent(topic);

    // Simple parsing
    const explanation = aiResponse.split("Quiz:")[0].replace("Explanation:", "").trim();
    const quizPart = aiResponse.split("Quiz:")[1]?.split("Tip:")[0] || "";
    const tip = aiResponse.split("Tip:")[1]?.trim() || "";

    const quiz = quizPart
      .split("\n")
      .filter(line => line.trim().match(/^\d/))
      .map(q => q.trim());

    const studyDoc = await Study.create({
      topic,
      explanation,
      quiz,
      tip
    });

    console.log("\n===== AI RESPONSE =====\n");
    console.log(studyDoc);

    res.json(studyDoc);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;