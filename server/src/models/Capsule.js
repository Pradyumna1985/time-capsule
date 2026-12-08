const mongoose = require("mongoose");

const snapshotSchema = new mongoose.Schema(
  {
    favouriteSong: { type: String, default: "", maxlength: 720 },
    worriedAbout: { type: String, default: "", maxlength: 720 },
    hopingFor: { type: String, default: "", maxlength: 720 },
    prediction2036: { type: String, default: "", maxlength: 1500 },
  },
  { _id: false, strict: "throw" }
);

const capsuleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 480 },
    author: { type: String, required: true, maxlength: 360 },
    message: { type: String, required: true, maxlength: 12000 },
    snapshot: { type: snapshotSchema, default: () => ({}) },
    sealedAt: { type: Date, required: true, immutable: true },
    opensAt: { type: Date, required: true, immutable: true },
    singletonKey: {
      type: String,
      required: true,
      immutable: true,
      enum: ["time-capsule-v1"],
      default: "time-capsule-v1",
    },
  },
  {
    versionKey: false,
    timestamps: false,
    strict: "throw",
  }
);

capsuleSchema.index({ singletonKey: 1 }, { unique: true, name: "one_capsule_only" });

module.exports = mongoose.model("Capsule", capsuleSchema);

