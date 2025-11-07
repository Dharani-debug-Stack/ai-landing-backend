// Backend/index.js
import express from "express";
import axios from "axios";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route to make sure server is running
app.get("/", (req, res) => {
  res.send("✅ Backend server is running!");
});

// Generate HTML from OpenRouter
app.post("/api/generate", async (req, res) => {
  const { prompt } = req.body;

  // Validate input
  if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
    return res.status(400).json({ error: "Prompt is required and must be a non-empty string." });
  }

  if (!process.env.OPENROUTER_API_KEY) {
    return res.status(500).json({ error: "OPENROUTER_API_KEY is missing in .env" });
  }

  try {
    // Log a masked version of the key for debugging (do NOT print the full key)
    const maskedKey = process.env.OPENROUTER_API_KEY
      ? process.env.OPENROUTER_API_KEY.slice(0, 8) + "..." + process.env.OPENROUTER_API_KEY.slice(-4)
      : "(not set)";
    console.info(`Using OpenRouter key: ${maskedKey}`);

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error("OpenRouter Error:", error.response?.data || error.message);

    // If OpenRouter returned a body, forward it so the frontend can see the exact error while debugging
    if (error.response?.data) {
      const status = error.response?.status || 500;
      return res.status(status).json(error.response.data);
    }

    res.status(500).json({ error: error.message || "OpenRouter request failed" });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));

