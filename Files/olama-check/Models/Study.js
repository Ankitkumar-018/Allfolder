const mongoose = require("mongoose");

const studySchema = new mongoose.Schema({
  topic: {
    type: String,
    required: true
  },
  explanation: String,
  quiz: [String],
  tip: String
}, { timestamps: true });

module.exports = mongoose.model("Study", studySchema);