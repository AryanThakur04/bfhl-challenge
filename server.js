require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const { processBfhl } = require("./lib/bfhl");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function getIdentity() {
  const user_id = process.env.USER_ID;
  const email_id = process.env.EMAIL_ID;
  const college_roll_number = process.env.COLLEGE_ROLL_NUMBER;

  if (!user_id || !email_id || !college_roll_number) {
    throw new Error(
      "Missing identity env vars: USER_ID, EMAIL_ID, COLLEGE_ROLL_NUMBER"
    );
  }

  return { user_id, email_id, college_roll_number };
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/bfhl", (req, res) => {
  try {
    const { data } = req.body;

    if (!Array.isArray(data)) {
      return res.status(400).json({
        error: "Request body must include a 'data' array of node strings.",
      });
    }

    const identity = getIdentity();
    const result = processBfhl(data);

    res.json({
      ...identity,
      ...result,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
