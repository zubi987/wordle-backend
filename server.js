const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// CORRECT dictionary path (your exact folder)
const dictPath = path.join(__dirname, "dictionary.json");

let dictionary = {};

if (fs.existsSync(dictPath)) {
  dictionary = JSON.parse(fs.readFileSync(dictPath, "utf8"));
  console.log("✅ Dictionary Loaded");
} else {
  console.log("❌ ERROR: dictionary.json NOT FOUND at", dictPath);
}

// Test route
app.get("/", (req, res) => {
  res.send("Backend OK");
});

// Solver route
app.post("/solve", (req, res) => {
  const { pattern, required = "", excluded = "" } = req.body;

  if (!pattern) return res.json({ suggestions: [] });

  const len = pattern.length;

  if (!dictionary[len]) {
    return res.json({ suggestions: [] });
  }

  const words = dictionary[len].map(w => w.toLowerCase());
  const reqSet = new Set(required.toLowerCase());
  const exSet = new Set(excluded.toLowerCase());

  const results = words.filter(word => {
    // Match green pattern
    for (let i = 0; i < len; i++) {
      if (pattern[i] !== "_" && pattern[i] !== word[i]) return false;
    }

    // Yellow required letters
    for (let r of reqSet) {
      if (!word.includes(r)) return false;
    }

    // Grey excluded letters
    for (let e of exSet) {
      if (word.includes(e)) return false;
    }

    return true;
  });

  res.json({ suggestions: results });
});

// Start server on SAFE PORT
app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});
