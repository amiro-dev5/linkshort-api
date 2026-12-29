const crypto = require("crypto");
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const CODE_LENGTH = 6;
const CODE_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

// In-memory storage (resets when the server restarts)
const links = [];

app.use(express.json());

function makeCode() {
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    code += CODE_CHARS[crypto.randomInt(0, CODE_CHARS.length)];
  }
  return code;
}

function generateUniqueCode() {
  let code;
  do {
    code = makeCode();
  } while (links.some((link) => link.code === code));
  return code;
}

function validateUrl(value) {
  if (typeof value !== "string" || value.trim() === "") {
    return { valid: false, error: "A valid URL string is required." };
  }

  const trimmedUrl = value.trim();

  try {
    const parsedUrl = new URL(trimmedUrl);
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return {
        valid: false,
        error: "URL must use http:// or https:// protocol.",
      };
    }

    return { valid: true, url: trimmedUrl };
  } catch {
    return { valid: false, error: "Invalid URL format." };
  }
}

// Create a short link
app.post("/api/links", (req, res) => {
  const validation = validateUrl(req.body?.url);

  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  const newLink = {
    code: generateUniqueCode(),
    url: validation.url,
    createdAt: new Date().toISOString(),
  };

  links.push(newLink);

  return res.status(201).json(newLink);
});

// Get all stored links
app.get("/api/links", (req, res) => {
  return res.json(links);
});

// Redirect using short code (defined after API routes to avoid conflicts)
app.get("/:code", (req, res) => {
  const { code } = req.params;
  const link = links.find((item) => item.code === code);

  if (!link) {
    return res.status(404).json({ error: "Short link not found." });
  }

  return res.redirect(link.url);
});

// Handle unmatched routes
app.use((req, res) => {
  return res.status(404).json({ error: "Route not found." });
});

// Handle invalid JSON and unexpected server errors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }

  console.error("Unexpected error:", err.message);
  return res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`LinkShort server running on port ${PORT}`);
});
