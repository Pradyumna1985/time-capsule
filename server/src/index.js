require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const helmet = require("helmet");
const cors = require("cors");
const Capsule = require("./models/Capsule");
const capsuleRouter = require("./routes/capsule");

const app = express();
const port = Number(process.env.PORT) || 5000;
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("This origin is not allowed by the API."));
    },
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
    maxAge: 600,
  })
);
app.use(express.json({ limit: "16kb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/capsule", capsuleRouter);
app.use((_req, res) => res.status(404).json({ error: "Not found." }));

app.use((error, _req, res, _next) => {
  if (error && error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }
  if (error && error.message === "This origin is not allowed by the API.") {
    return res.status(403).json({ error: "This origin is not allowed." });
  }
  console.error("API error:", error);
  return res.status(500).json({ error: "Something went wrong. Please try again." });
});

async function start() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required.");
  }
  await mongoose.connect(process.env.MONGODB_URI);
  await Capsule.init();
  app.listen(port, () => {
    console.log("Time Capsule API listening on port " + port);
  });
}

start().catch((error) => {
  console.error("Could not start the Time Capsule API:", error.message);
  process.exitCode = 1;
});

