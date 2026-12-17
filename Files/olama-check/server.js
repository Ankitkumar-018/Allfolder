require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const studyRoutes = require("./Routes/StudyRoutes");

const app = express();

// Middleware
app.use(express.json());

// Connect DB
connectDB();

// Routes
app.use("/api/study", studyRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});