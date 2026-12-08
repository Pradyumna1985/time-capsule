const express = require("express");
const rateLimit = require("express-rate-limit").rateLimit;
const Capsule = require("../models/Capsule");

const router = express.Router();
const SINGLETON_KEY = "time-capsule-v1";
const PRODUCTION_OPENS_AT = new Date("2035-12-31T18:30:00.000Z");
const MAX_LENGTHS = {
  title: 80,
  author: 60,
  message: 2000,
  favouriteSong: 120,
  worriedAbout: 120,
  hopingFor: 120,
  prediction2036: 250,
};

const publishLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many sealing attempts. Please wait a little and try again." },
});

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function plainText(value, field, { required = false } = {}) {
  if (typeof value !== "string") {
    if (!required && (value === undefined || value === null)) return "";
    throw new InputError(field + " must be text.");
  }

  const cleaned = value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();

  if (required && !cleaned) throw new InputError(field + " is required.");
  const limit = MAX_LENGTHS[field];
  if (Array.from(cleaned).length > limit) {
    throw new InputError(field + " must be " + limit + " characters or fewer.");
  }

  return escapeHtml(cleaned);
}

function metadataFor(capsule) {
  return {
    title: capsule.title,
    author: capsule.author,
    sealedAt: capsule.sealedAt,
    opensAt: capsule.opensAt,
  };
}

function currentPayload(capsule, now) {
  const isOpen = now.getTime() >= new Date(capsule.opensAt).getTime();
  const result = metadataFor(capsule);
  if (isOpen) {
    result.isOpen = true;
    result.message = capsule.message;
    result.snapshot = capsule.snapshot || {};
  } else {
    result.isOpen = false;
  }
  return result;
}

class InputError extends Error {}

router.get("/", async (_req, res) => {
  const now = new Date();
  const capsule = await Capsule.findOne({ singletonKey: SINGLETON_KEY }).lean();

  if (!capsule) {
    return res.json({ serverTime: now.toISOString(), capsule: null });
  }

  return res.json({
    serverTime: now.toISOString(),
    capsule: currentPayload(capsule, now),
  });
});

router.post("/", publishLimiter, async (req, res) => {
  try {
    const existing = await Capsule.exists({ singletonKey: SINGLETON_KEY });
    if (existing) {
      return res.status(409).json({ error: "The time capsule has already been sealed." });
    }

    const body = req.body || {};
    if (body.snapshot !== undefined && (typeof body.snapshot !== "object" || body.snapshot === null || Array.isArray(body.snapshot))) {
      throw new InputError("snapshot must be an object.");
    }

    const snapshotInput = body.snapshot || {};
    const now = new Date();
    const opensAt =
      process.env.CAPSULE_TEST_MODE === "true"
        ? new Date(now.getTime() + 60 * 1000)
        : PRODUCTION_OPENS_AT;

    const document = new Capsule({
      title: plainText(body.title, "title", { required: true }),
      author: plainText(body.author, "author", { required: true }),
      message: plainText(body.message, "message", { required: true }),
      snapshot: {
        favouriteSong: plainText(snapshotInput.favouriteSong, "favouriteSong"),
        worriedAbout: plainText(snapshotInput.worriedAbout, "worriedAbout"),
        hopingFor: plainText(snapshotInput.hopingFor, "hopingFor"),
        prediction2036: plainText(snapshotInput.prediction2036, "prediction2036"),
      },
      sealedAt: now,
      opensAt,
      singletonKey: SINGLETON_KEY,
    });

    await document.save();
    const responseTime = new Date();
    return res.status(201).json({
      serverTime: responseTime.toISOString(),
      capsule: currentPayload(document.toObject(), responseTime),
    });
  } catch (error) {
    if (error instanceof InputError) {
      return res.status(400).json({ error: error.message });
    }
    if (error && error.code === 11000) {
      return res.status(409).json({ error: "The time capsule has already been sealed." });
    }
    throw error;
  }
});

module.exports = router;

